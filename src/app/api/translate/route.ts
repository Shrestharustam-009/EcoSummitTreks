import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import {
  normalizeLanguageCode,
  parseLocalizationConfig,
  UI_DICTIONARIES,
  type SupportedLanguageCode,
  type UiDictionaryKey,
} from "@/lib/localization";

// Build case-insensitive reverse index from English UI dictionary -> key for instant high-accuracy hits
const EN_DICT_REVERSE = new Map<string, UiDictionaryKey>(
  (Object.entries(UI_DICTIONARIES.en) as [UiDictionaryKey, string][]).map(
    ([key, val]) => [val.trim().toLowerCase(), key]
  )
);

const translateRequestSchema = z.object({
  targetLang: z.string().trim().min(2).max(16),
  texts: z
    .array(z.string().max(1200))
    .min(1, "At least one text string is required")
    .max(40, "Maximum 40 texts per translation batch"),
});

// Bounded in-memory LRU cache keyed by `${targetLang}:${text}`
const MAX_CACHE_ENTRIES = 2500;
const translationCache = new Map<string, string>();

function getCachedTranslation(key: string): string | undefined {
  const hit = translationCache.get(key);
  if (hit !== undefined) {
    // Refresh LRU recency
    translationCache.delete(key);
    translationCache.set(key, hit);
  }
  return hit;
}

function setCachedTranslation(key: string, value: string): void {
  if (translationCache.has(key)) {
    translationCache.delete(key);
  } else if (translationCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = translationCache.keys().next().value;
    if (oldestKey !== undefined) {
      translationCache.delete(oldestKey);
    }
  }
  translationCache.set(key, value);
}

function toProviderLangCode(code: SupportedLanguageCode): string {
  if (code === "zh") return "zh-CN";
  return code;
}

async function translateSingleText(
  text: string,
  targetLang: SupportedLanguageCode
): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed) return text;

  const cacheKey = `${targetLang}:${trimmed}`;
  const cached = getCachedTranslation(cacheKey);
  if (cached !== undefined) return cached;

  // 1. Instant curated UI dictionary hit (zero network latency)
  const dictKey = EN_DICT_REVERSE.get(trimmed.toLowerCase());
  if (dictKey) {
    const curated = UI_DICTIONARIES[targetLang]?.[dictKey];
    if (curated) {
      setCachedTranslation(cacheKey, curated);
      return curated;
    }
  }

  const tl = toProviderLangCode(targetLang);

  // 2. Primary free endpoint (Google Translate gtx)
  try {
    const endpoint = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(
      tl
    )}&dt=t&q=${encodeURIComponent(trimmed)}`;

    const res = await fetch(endpoint, {
      method: "GET",
      signal: AbortSignal.timeout(4500),
      headers: {
        Accept: "application/json",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });

    if (res.ok) {
      const data = (await res.json()) as unknown;
      if (Array.isArray(data) && Array.isArray(data[0])) {
        const translated = (data[0] as unknown[])
          .map((segment) =>
            Array.isArray(segment) && typeof segment[0] === "string"
              ? segment[0]
              : ""
          )
          .join("")
          .trim();

        if (translated) {
          setCachedTranslation(cacheKey, translated);
          return translated;
        }
      }
    }
  } catch {
    // Fall through to secondary provider
  }

  // 3. Secondary free endpoint (MyMemory)
  try {
    const mmEndpoint = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      trimmed
    )}&langpair=${encodeURIComponent(`en|${tl}`)}`;
    const mmRes = await fetch(mmEndpoint, {
      method: "GET",
      signal: AbortSignal.timeout(4000),
      headers: { Accept: "application/json" },
    });
    if (mmRes.ok) {
      const mmJson = (await mmRes.json()) as {
        responseData?: { translatedText?: string };
      };
      const translated = mmJson.responseData?.translatedText?.trim();
      if (translated && translated.toLowerCase() !== "invalid language pair") {
        setCachedTranslation(cacheKey, translated);
        return translated;
      }
    }
  } catch {
    // Graceful fallback to original text if all upstream providers fail
  }

  return text;
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = translateRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            parsed.error.issues[0]?.message ||
            "Invalid translation request payload",
        },
        { status: 400 }
      );
    }

    const targetLang = normalizeLanguageCode(parsed.data.targetLang);
    if (!targetLang) {
      return NextResponse.json(
        { ok: false, error: "Unsupported target language" },
        { status: 400 }
      );
    }

    const row = await prisma.siteSetting.findUnique({
      where: { id: "default" },
      select: { localizationConfig: true, defaultLanguage: true },
    });
    const localizationConfig = parseLocalizationConfig(
      row?.localizationConfig,
      row?.defaultLanguage
    );

    if (!localizationConfig.enabledLanguages.includes(targetLang)) {
      return NextResponse.json(
        {
          ok: false,
          error: `Language "${targetLang}" is not enabled in site settings`,
        },
        { status: 400 }
      );
    }

    if (targetLang === "en") {
      return NextResponse.json({
        ok: true,
        targetLang,
        translations: parsed.data.texts,
        cachedCount: parsed.data.texts.length,
        translatedCount: 0,
      });
    }

    // Deduplicate identical strings within the batch while preserving order
    const uniqueInputs = Array.from(
      new Set(parsed.data.texts.map((t) => t.trim()).filter(Boolean))
    );

    let cachedCount = 0;
    let translatedCount = 0;
    const resolvedMap = new Map<string, string>();

    const toFetch: string[] = [];
    for (const item of uniqueInputs) {
      const hit = getCachedTranslation(`${targetLang}:${item}`);
      if (hit !== undefined) {
        resolvedMap.set(item, hit);
        cachedCount += 1;
      } else {
        toFetch.push(item);
      }
    }

    // Concurrency-capped translation fan-out (max 6 concurrent requests)
    const CONCURRENCY = 6;
    for (let i = 0; i < toFetch.length; i += CONCURRENCY) {
      const slice = toFetch.slice(i, i + CONCURRENCY);
      const results = await Promise.all(
        slice.map(async (item) => {
          const out = await translateSingleText(item, targetLang);
          return [item, out] as const;
        })
      );
      for (const [original, translated] of results) {
        resolvedMap.set(original, translated);
        if (translated !== original) translatedCount += 1;
      }
    }

    const translations = parsed.data.texts.map((raw) => {
      const trimmed = raw.trim();
      if (!trimmed) return raw;
      return resolvedMap.get(trimmed) ?? raw;
    });

    return NextResponse.json({
      ok: true,
      targetLang,
      translations,
      cachedCount,
      translatedCount,
    });
  } catch (err) {
    console.error("POST /api/translate error:", err);
    return NextResponse.json({
      ok: true,
      targetLang: "en",
      translations: [],
      cachedCount: 0,
      translatedCount: 0,
      fallback: true,
    });
  }
}
