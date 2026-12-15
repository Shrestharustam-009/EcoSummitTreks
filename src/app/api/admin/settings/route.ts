import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth/guards";
import {
  revalidateHomepage,
  revalidatePublicCatalog,
  revalidateSeoAndSettings,
} from "@/lib/admin-cache";
import {
  DEFAULT_LOCALIZATION_CONFIG,
  parseLocalizationConfig,
  SUPPORTED_LANGUAGE_CODES,
} from "@/lib/localization";
import {
  DEFAULT_FALLBACK_RATES,
  normalizeCurrencyCode,
  parseCurrencyConfig,
  SUPPORTED_CURRENCY_CODES,
} from "@/lib/currency";
import { parseSiteLanguage } from "@/lib/languages";

const localizationConfigSchema = z.object({
  defaultLanguage: z.enum(SUPPORTED_LANGUAGE_CODES),
  enabledLanguages: z
    .array(z.enum(SUPPORTED_LANGUAGE_CODES))
    .min(1, "Select at least one frontend language"),
});

const currencyConfigSchema = z.object({
  baseCurrency: z.enum(SUPPORTED_CURRENCY_CODES),
  enabledCurrencies: z
    .array(z.enum(SUPPORTED_CURRENCY_CODES))
    .min(1, "Select at least one frontend currency"),
  pricingMode: z.enum(["api", "manual"]),
  apiProviderUrl: z
    .preprocess(
      (val) => (typeof val === "string" && val.trim() === "" ? undefined : val),
      z
        .string()
        .trim()
        .max(300)
        .refine(
          (val) =>
            val.startsWith("https://") || val.startsWith("http://"),
          "Exchange rate API URL must start with https:// or http://"
        )
        .optional()
    ),
  markupPercent: z.coerce.number().min(0).max(50).default(0),
  roundToNearest: z.coerce.number().int().min(1).max(1000).default(1),
  fallbackRates: z.preprocess((raw) => {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return { ...DEFAULT_FALLBACK_RATES };
    }
    const out: Record<string, number> = { ...DEFAULT_FALLBACK_RATES };
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      const code = normalizeCurrencyCode(k);
      const num = Number(v);
      if (code && Number.isFinite(num) && num > 0) {
        out[code] = Math.round(num * 1000000) / 1000000;
      }
    }
    return out;
  }, z.record(z.string(), z.number().positive())),
  lastSyncedAt: z.string().trim().max(80).optional(),
});

const adminSettingsPatchSchema = z.object({
  localizationConfig: localizationConfigSchema.optional(),
  currencyConfig: currencyConfigSchema.optional(),
});

export async function GET(request: Request) {
  const auth = await requireAdminApi(request, { permission: "seo:write" });
  if (!auth.ok) return auth.response;

  const row = await prisma.siteSetting.findUnique({
    where: { id: "default" },
    select: {
      siteName: true,
      defaultLanguage: true,
      defaultCurrency: true,
      usdExchangeRate: true,
      localizationConfig: true,
      currencyConfig: true,
    },
  });

  const localizationConfig = parseLocalizationConfig(
    row?.localizationConfig,
    row?.defaultLanguage
  );
  const currencyConfig = parseCurrencyConfig(row?.currencyConfig);

  return NextResponse.json({
    ok: true,
    localizationConfig,
    currencyConfig,
    settings: {
      siteName: row?.siteName ?? "Nepal Society Treks",
      defaultLanguage: row?.defaultLanguage ?? DEFAULT_LOCALIZATION_CONFIG.defaultLanguage,
      defaultCurrency: row?.defaultCurrency ?? currencyConfig.baseCurrency,
      usdExchangeRate: row?.usdExchangeRate ?? 135,
    },
  });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi(request, { permission: "seo:write" });
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = adminSettingsPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            parsed.error.issues[0]?.message ||
            "Invalid languages or currency settings payload",
        },
        { status: 400 }
      );
    }

    const existing = await prisma.siteSetting.findUnique({
      where: { id: "default" },
      select: {
        defaultLanguage: true,
        localizationConfig: true,
        currencyConfig: true,
      },
    });

    let nextLocalization = parseLocalizationConfig(
      existing?.localizationConfig,
      existing?.defaultLanguage
    );
    if (parsed.data.localizationConfig) {
      const enabled = Array.from(
        new Set(parsed.data.localizationConfig.enabledLanguages)
      );
      if (!enabled.includes(parsed.data.localizationConfig.defaultLanguage)) {
        enabled.unshift(parsed.data.localizationConfig.defaultLanguage);
      }
      nextLocalization = {
        defaultLanguage: parsed.data.localizationConfig.defaultLanguage,
        enabledLanguages: enabled,
      };
    }

    let nextCurrency = parseCurrencyConfig(existing?.currencyConfig);
    if (parsed.data.currencyConfig) {
      const enabled = Array.from(
        new Set(parsed.data.currencyConfig.enabledCurrencies)
      );
      if (!enabled.includes(parsed.data.currencyConfig.baseCurrency)) {
        enabled.unshift(parsed.data.currencyConfig.baseCurrency);
      }
      nextCurrency = {
        baseCurrency: parsed.data.currencyConfig.baseCurrency,
        enabledCurrencies: enabled,
        pricingMode: parsed.data.currencyConfig.pricingMode,
        apiProviderUrl:
          parsed.data.currencyConfig.apiProviderUrl ||
          "https://open.er-api.com/v6/latest/{base}",
        markupPercent: parsed.data.currencyConfig.markupPercent,
        roundToNearest: parsed.data.currencyConfig.roundToNearest,
        fallbackRates: parsed.data.currencyConfig.fallbackRates,
        ...(parsed.data.currencyConfig.lastSyncedAt
          ? { lastSyncedAt: parsed.data.currencyConfig.lastSyncedAt }
          : {}),
      };
    }

    const legacyDefaultLang = parseSiteLanguage(
      nextLocalization.defaultLanguage === "zh"
        ? "zh-CN"
        : nextLocalization.defaultLanguage
    );

    const nprFallbackRate =
      nextCurrency.fallbackRates.NPR &&
      nextCurrency.fallbackRates.USD &&
      nextCurrency.fallbackRates.USD > 0
        ? Math.round(
            (nextCurrency.fallbackRates.NPR / nextCurrency.fallbackRates.USD) *
              100
          ) / 100
        : undefined;

    await prisma.siteSetting.upsert({
      where: { id: "default" },
      update: {
        localizationConfig: nextLocalization as unknown as Prisma.InputJsonValue,
        currencyConfig: nextCurrency as unknown as Prisma.InputJsonValue,
        defaultLanguage: legacyDefaultLang,
        defaultCurrency: nextCurrency.baseCurrency,
        ...(nprFallbackRate && nprFallbackRate > 1
          ? { usdExchangeRate: nprFallbackRate }
          : {}),
      },
      create: {
        id: "default",
        localizationConfig: nextLocalization as unknown as Prisma.InputJsonValue,
        currencyConfig: nextCurrency as unknown as Prisma.InputJsonValue,
        defaultLanguage: legacyDefaultLang,
        defaultCurrency: nextCurrency.baseCurrency,
        ...(nprFallbackRate && nprFallbackRate > 1
          ? { usdExchangeRate: nprFallbackRate }
          : {}),
      },
    });

    revalidateHomepage();
    revalidateSeoAndSettings([
      "/",
      "/destinations",
      "/compare",
      "/treks",
      "/blog",
      "/contact",
    ]);
    revalidatePublicCatalog(["/compare"]);

    return NextResponse.json({
      ok: true,
      localizationConfig: nextLocalization,
      currencyConfig: nextCurrency,
    });
  } catch (err) {
    console.error("PATCH /api/admin/settings error:", err);
    return NextResponse.json(
      {
        ok: false,
        error: "Unable to save language and currency settings right now.",
      },
      { status: 500 }
    );
  }
}
