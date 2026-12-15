import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  DEFAULT_FALLBACK_RATES,
  parseCurrencyConfig,
  SUPPORTED_CURRENCY_CODES,
} from "@/lib/currency";

function buildRatesEndpoint(
  baseCurrency: string,
  configuredUrl?: string
): string {
  const defaultUrl = `https://open.er-api.com/v6/latest/${encodeURIComponent(baseCurrency)}`;
  if (!configuredUrl || !configuredUrl.trim()) return defaultUrl;
  const trimmed = configuredUrl.trim();
  if (!trimmed.startsWith("https://") && !trimmed.startsWith("http://")) {
    return defaultUrl;
  }
  if (trimmed.includes("{base}")) {
    return trimmed.replaceAll("{base}", encodeURIComponent(baseCurrency));
  }
  return trimmed;
}

function normalizeFallbackRatesForBase(
  fallbackRates: Record<string, number>,
  baseCurrency: string
): Record<string, number> {
  const baseInUsd =
    fallbackRates[baseCurrency] && fallbackRates[baseCurrency] > 0
      ? fallbackRates[baseCurrency]
      : DEFAULT_FALLBACK_RATES[
          baseCurrency as keyof typeof DEFAULT_FALLBACK_RATES
        ] ?? 1;

  const normalized: Record<string, number> = {};
  for (const code of SUPPORTED_CURRENCY_CODES) {
    if (code === baseCurrency) {
      normalized[code] = 1;
      continue;
    }
    const raw =
      fallbackRates[code] && fallbackRates[code] > 0
        ? fallbackRates[code]
        : DEFAULT_FALLBACK_RATES[code] ?? 1;
    // If fallbackRates already has baseCurrency === 1, keep raw; otherwise re-base cleanly
    normalized[code] =
      Math.abs(baseInUsd - 1) < 0.0001
        ? raw
        : Math.round((raw / baseInUsd) * 1000000) / 1000000;
  }
  return normalized;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const forceRefresh = url.searchParams.get("refresh") === "1";

  try {
    const row = await prisma.siteSetting.findUnique({
      where: { id: "default" },
      select: { currencyConfig: true },
    });

    const currencyConfig = parseCurrencyConfig(row?.currencyConfig);
    const baseCurrency = currencyConfig.baseCurrency;
    const fallbackRates = normalizeFallbackRatesForBase(
      currencyConfig.fallbackRates,
      baseCurrency
    );

    const endpoint = buildRatesEndpoint(
      baseCurrency,
      currencyConfig.apiProviderUrl
    );

    let liveRates: Record<string, number> | null = null;
    let updatedAt = currencyConfig.lastSyncedAt || new Date().toISOString();

    try {
      const fetchInit: RequestInit & {
        next?: { revalidate?: number; tags?: string[] };
      } = forceRefresh
        ? {
            cache: "no-store",
            signal: AbortSignal.timeout(4000),
            headers: { Accept: "application/json" },
          }
        : {
            next: { revalidate: 21600, tags: ["settings"] },
            signal: AbortSignal.timeout(4000),
            headers: { Accept: "application/json" },
          };

      const res = await fetch(endpoint, fetchInit);
      if (res.ok) {
        const json = (await res.json()) as {
          rates?: Record<string, unknown>;
          conversion_rates?: Record<string, unknown>;
          time_last_update_utc?: string;
        };
        const rawMap = json.rates ?? json.conversion_rates;
        if (rawMap && typeof rawMap === "object") {
          const picked: Record<string, number> = { ...fallbackRates };
          let matchedCount = 0;
          for (const code of SUPPORTED_CURRENCY_CODES) {
            const val = Number(rawMap[code]);
            if (Number.isFinite(val) && val > 0) {
              picked[code] = Math.round(val * 1000000) / 1000000;
              matchedCount += 1;
            }
          }
          if (matchedCount >= 3) {
            picked[baseCurrency] = 1;
            liveRates = picked;
            updatedAt = json.time_last_update_utc
              ? new Date(json.time_last_update_utc).toISOString()
              : new Date().toISOString();
          }
        }
      }
    } catch {
      // Graceful fallback to configured fallbackRates on network/timeout error
    }

    return NextResponse.json(
      {
        ok: true,
        baseCurrency,
        pricingMode: currencyConfig.pricingMode,
        enabledCurrencies: currencyConfig.enabledCurrencies,
        markupPercent: currencyConfig.markupPercent,
        roundToNearest: currencyConfig.roundToNearest,
        rates: liveRates ?? fallbackRates,
        source: liveRates ? "live" : "fallback",
        updatedAt,
      },
      {
        headers: {
          "Cache-Control": forceRefresh
            ? "no-store"
            : "public, s-maxage=300, stale-while-revalidate=3600",
        },
      }
    );
  } catch (err) {
    console.error("GET /api/currency/rates error:", err);
    return NextResponse.json(
      {
        ok: true,
        baseCurrency: "USD",
        pricingMode: "api",
        enabledCurrencies: ["USD", "EUR", "GBP", "AUD", "NPR"],
        markupPercent: 0,
        roundToNearest: 1,
        rates: { ...DEFAULT_FALLBACK_RATES },
        source: "fallback",
        updatedAt: new Date().toISOString(),
      },
      { status: 200 }
    );
  }
}
