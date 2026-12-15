import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import {
  DEFAULT_FALLBACK_RATES,
  SUPPORTED_CURRENCY_CODES,
  type CurrencyConfigDTO,
} from "@/lib/currency";

function normalizeRatesToBase(
  fallbackRates: Record<string, number>,
  baseCurrency: string
): Record<string, number> {
  const baseInUsd =
    fallbackRates[baseCurrency] && fallbackRates[baseCurrency] > 0
      ? fallbackRates[baseCurrency]
      : DEFAULT_FALLBACK_RATES[
          baseCurrency as keyof typeof DEFAULT_FALLBACK_RATES
        ] ?? 1;

  const out: Record<string, number> = {};
  for (const code of SUPPORTED_CURRENCY_CODES) {
    if (code === baseCurrency) {
      out[code] = 1;
      continue;
    }
    const raw =
      fallbackRates[code] && fallbackRates[code] > 0
        ? fallbackRates[code]
        : DEFAULT_FALLBACK_RATES[code] ?? 1;
    out[code] =
      Math.abs(baseInUsd - 1) < 0.0001
        ? raw
        : Math.round((raw / baseInUsd) * 1000000) / 1000000;
  }
  return out;
}

/**
 * Server-cached initial exchange rates passed from RootLayout into StorefrontPreferencesProvider.
 * Guarantees instant SSR pricing with zero flicker and safe fallback when offline.
 */
export async function getInitialCurrencyRates(
  currencyConfig: CurrencyConfigDTO
): Promise<Record<string, number>> {
  "use cache";
  cacheLife("hours");
  cacheTag("currency-rates", "settings");

  const baseCurrency = currencyConfig.baseCurrency;
  const fallback = normalizeRatesToBase(
    currencyConfig.fallbackRates,
    baseCurrency
  );

  const configured = currencyConfig.apiProviderUrl?.trim();
  const endpoint =
    configured &&
    (configured.startsWith("https://") || configured.startsWith("http://"))
      ? configured.includes("{base}")
        ? configured.replaceAll("{base}", encodeURIComponent(baseCurrency))
        : configured
      : `https://open.er-api.com/v6/latest/${encodeURIComponent(baseCurrency)}`;

  try {
    const res = await fetch(endpoint, {
      signal: AbortSignal.timeout(3000),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return fallback;
    const json = (await res.json()) as {
      rates?: Record<string, unknown>;
      conversion_rates?: Record<string, unknown>;
    };
    const rawMap = json.rates ?? json.conversion_rates;
    if (!rawMap || typeof rawMap !== "object") return fallback;

    const picked: Record<string, number> = { ...fallback };
    let matched = 0;
    for (const code of SUPPORTED_CURRENCY_CODES) {
      const val = Number(rawMap[code]);
      if (Number.isFinite(val) && val > 0) {
        picked[code] = Math.round(val * 1000000) / 1000000;
        matched += 1;
      }
    }
    if (matched >= 3) {
      picked[baseCurrency] = 1;
      return picked;
    }
  } catch {
    // Graceful fallback when external exchange rate API is unavailable
  }

  return fallback;
}
