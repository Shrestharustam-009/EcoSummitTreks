export const SUPPORTED_CURRENCY_CODES = [
  "USD",
  "EUR",
  "GBP",
  "AUD",
  "CAD",
  "CHF",
  "JPY",
  "INR",
  "NPR",
  "SGD",
  "NZD",
] as const;

export type SupportedCurrencyCode = (typeof SUPPORTED_CURRENCY_CODES)[number];

export type CurrencyPricingMode = "api" | "manual";

export interface SupportedCurrencyMeta {
  code: SupportedCurrencyCode;
  symbol: string;
  name: string;
  decimals: number;
  countryCode: string;
  spaceAfterSymbol?: boolean;
}

export const SUPPORTED_CURRENCIES: readonly SupportedCurrencyMeta[] = [
  { code: "USD", symbol: "$", name: "US Dollar", decimals: 0, countryCode: "US" },
  { code: "EUR", symbol: "€", name: "Euro", decimals: 0, countryCode: "EU" },
  { code: "GBP", symbol: "£", name: "British Pound", decimals: 0, countryCode: "GB" },
  { code: "AUD", symbol: "A$", name: "Australian Dollar", decimals: 0, countryCode: "AU" },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar", decimals: 0, countryCode: "CA" },
  { code: "CHF", symbol: "CHF", name: "Swiss Franc", decimals: 0, countryCode: "CH", spaceAfterSymbol: true },
  { code: "JPY", symbol: "¥", name: "Japanese Yen", decimals: 0, countryCode: "JP" },
  { code: "INR", symbol: "₹", name: "Indian Rupee", decimals: 0, countryCode: "IN" },
  { code: "NPR", symbol: "NPR", name: "Nepalese Rupee", decimals: 0, countryCode: "NP", spaceAfterSymbol: true },
  { code: "SGD", symbol: "S$", name: "Singapore Dollar", decimals: 0, countryCode: "SG" },
  { code: "NZD", symbol: "NZ$", name: "New Zealand Dollar", decimals: 0, countryCode: "NZ" },
] as const;

/**
 * Default exchange rates expressed relative to 1 USD.
 */
export const DEFAULT_FALLBACK_RATES: Record<SupportedCurrencyCode, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  AUD: 1.53,
  CAD: 1.38,
  CHF: 0.88,
  JPY: 152,
  INR: 84,
  NPR: 135,
  SGD: 1.34,
  NZD: 1.67,
};

export interface CurrencyConfigDTO {
  baseCurrency: SupportedCurrencyCode;
  enabledCurrencies: SupportedCurrencyCode[];
  pricingMode: CurrencyPricingMode;
  apiProviderUrl?: string;
  markupPercent: number;
  roundToNearest: number;
  fallbackRates: Record<string, number>;
  lastSyncedAt?: string;
}

export const DEFAULT_CURRENCY_CONFIG: CurrencyConfigDTO = {
  baseCurrency: "USD",
  enabledCurrencies: ["USD", "EUR", "GBP", "AUD", "NPR"],
  pricingMode: "api",
  apiProviderUrl: "https://open.er-api.com/v6/latest/{base}",
  markupPercent: 0,
  roundToNearest: 1,
  fallbackRates: { ...DEFAULT_FALLBACK_RATES },
};

export function normalizeCurrencyCode(
  input: unknown
): SupportedCurrencyCode | null {
  if (typeof input !== "string") return null;
  const upper = input.trim().toUpperCase();
  return (SUPPORTED_CURRENCY_CODES as readonly string[]).includes(upper)
    ? (upper as SupportedCurrencyCode)
    : null;
}

export function isSupportedCurrencyCode(
  input: unknown
): input is SupportedCurrencyCode {
  return normalizeCurrencyCode(input) !== null;
}

export function getCurrencyMeta(
  code: string | null | undefined
): SupportedCurrencyMeta {
  const normalized = normalizeCurrencyCode(code) ?? "USD";
  return (
    SUPPORTED_CURRENCIES.find((item) => item.code === normalized) ??
    SUPPORTED_CURRENCIES[0]
  );
}

export function parseTripCurrencyPrices(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const code = normalizeCurrencyCode(k);
    if (!code) continue;
    const num = typeof v === "number" ? v : Number(v);
    if (Number.isFinite(num) && num > 0) {
      out[code] = Math.round(num);
    }
  }
  return out;
}

export function parseCurrencyConfig(raw: unknown): CurrencyConfigDTO {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      ...DEFAULT_CURRENCY_CONFIG,
      fallbackRates: { ...DEFAULT_FALLBACK_RATES },
    };
  }

  const record = raw as Record<string, unknown>;
  const baseCurrency =
    normalizeCurrencyCode(record.baseCurrency) ??
    DEFAULT_CURRENCY_CONFIG.baseCurrency;

  const rawEnabled = Array.isArray(record.enabledCurrencies)
    ? record.enabledCurrencies
        .map((c) => normalizeCurrencyCode(c))
        .filter((c): c is SupportedCurrencyCode => c !== null)
    : DEFAULT_CURRENCY_CONFIG.enabledCurrencies;

  const uniqueEnabled = Array.from(
    new Set<SupportedCurrencyCode>(
      rawEnabled.length > 0 ? rawEnabled : DEFAULT_CURRENCY_CONFIG.enabledCurrencies
    )
  );
  if (!uniqueEnabled.includes(baseCurrency)) {
    uniqueEnabled.unshift(baseCurrency);
  }

  const pricingMode: CurrencyPricingMode =
    record.pricingMode === "manual" ? "manual" : "api";

  const rawMarkup = Number(record.markupPercent);
  const markupPercent =
    Number.isFinite(rawMarkup) && rawMarkup >= 0 && rawMarkup <= 50
      ? Math.round(rawMarkup * 100) / 100
      : 0;

  const rawRound = Number(record.roundToNearest);
  const roundToNearest =
    Number.isFinite(rawRound) && rawRound >= 1 && rawRound <= 1000
      ? Math.round(rawRound)
      : 1;

  const fallbackRates: Record<string, number> = { ...DEFAULT_FALLBACK_RATES };
  if (
    record.fallbackRates &&
    typeof record.fallbackRates === "object" &&
    !Array.isArray(record.fallbackRates)
  ) {
    for (const [k, v] of Object.entries(
      record.fallbackRates as Record<string, unknown>
    )) {
      const code = normalizeCurrencyCode(k);
      const rate = typeof v === "number" ? v : Number(v);
      if (code && Number.isFinite(rate) && rate > 0) {
        fallbackRates[code] = rate;
      }
    }
  }

  const apiProviderUrl =
    typeof record.apiProviderUrl === "string" && record.apiProviderUrl.trim()
      ? record.apiProviderUrl.trim()
      : DEFAULT_CURRENCY_CONFIG.apiProviderUrl;

  const lastSyncedAt =
    typeof record.lastSyncedAt === "string" && record.lastSyncedAt.trim()
      ? record.lastSyncedAt.trim()
      : undefined;

  return {
    baseCurrency,
    enabledCurrencies: uniqueEnabled,
    pricingMode,
    apiProviderUrl,
    markupPercent,
    roundToNearest,
    fallbackRates,
    lastSyncedAt,
  };
}

export function formatCurrencyAmount(
  amount: number,
  currencyCode: string
): string {
  const meta = getCurrencyMeta(currencyCode);
  const safeAmount = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  const formattedNumber = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: meta.decimals,
    maximumFractionDigits: meta.decimals,
  }).format(safeAmount);
  return meta.spaceAfterSymbol
    ? `${meta.symbol} ${formattedNumber}`
    : `${meta.symbol}${formattedNumber}`;
}

export interface ResolveTripPriceInput {
  /** Base USD price for the trip (or derived USD equivalent when priceUsd is omitted). */
  baseUsdPrice: number;
  /** Optional admin-entered exact per-currency prices from Trip.currencyPrices. */
  currencyPrices?: Record<string, number> | null;
  /** Requested target currency code from visitor selector. */
  targetCurrency: string;
  /** Active site CurrencyConfigDTO. */
  currencyConfig: CurrencyConfigDTO;
  /** Live rates map (ideally keyed relative to currencyConfig.baseCurrency or USD). */
  liveRates?: Record<string, number> | null;
}

export interface ResolvedTripPrice {
  amount: number;
  currency: SupportedCurrencyCode;
  formatted: string;
  mode: CurrencyPricingMode;
  isFallback: boolean;
}

function applyRounding(value: number, step: number): number {
  const safeStep = step >= 1 ? step : 1;
  return Math.max(1, Math.round(value / safeStep) * safeStep);
}

/**
 * Resolves a trip's display price in either "manual" or "api" mode.
 * - Enforces that targetCurrency is inside currencyConfig.enabledCurrencies.
 * - In "manual" mode, uses exact currencyPrices[targetCurrency] if > 0; otherwise gracefully falls back to conversion (flagged isFallback: true).
 * - In "api" mode, converts baseUsdPrice via liveRates (or fallbackRates), applying markupPercent and roundToNearest.
 */
export function resolveTripPrice({
  baseUsdPrice,
  currencyPrices,
  targetCurrency,
  currencyConfig,
  liveRates,
}: ResolveTripPriceInput): ResolvedTripPrice {
  const normalizedTarget = normalizeCurrencyCode(targetCurrency);
  const effectiveCurrency: SupportedCurrencyCode =
    normalizedTarget && currencyConfig.enabledCurrencies.includes(normalizedTarget)
      ? normalizedTarget
      : currencyConfig.baseCurrency;

  const manualMap = parseTripCurrencyPrices(currencyPrices);
  const safeBaseUsd =
    Number.isFinite(baseUsdPrice) && baseUsdPrice > 0 ? baseUsdPrice : 0;

  const computeConverted = (): { amount: number; usedLiveRate: boolean } => {
    // Determine USD -> effectiveCurrency conversion multiplier.
    // liveRates are returned relative to currencyConfig.baseCurrency (from /api/currency/rates),
    // while fallbackRates default to USD-based (or baseCurrency-based). Normalizing via rate[target] / rate["USD"]
    // works accurately regardless of whether the rates map is USD-based or baseCurrency-based.
    const resolveRateFromMap = (
      ratesMap: Record<string, number> | null | undefined
    ): number | null => {
      if (!ratesMap) return null;
      const targetRate = ratesMap[effectiveCurrency];
      if (!Number.isFinite(targetRate) || targetRate <= 0) return null;
      const usdRate = ratesMap.USD;
      if (Number.isFinite(usdRate) && usdRate > 0) {
        return targetRate / usdRate;
      }
      if (currencyConfig.baseCurrency === "USD") {
        return targetRate;
      }
      return null;
    };

    if (effectiveCurrency === "USD") {
      let rawUsd = safeBaseUsd;
      if (
        currencyConfig.markupPercent > 0 &&
        currencyConfig.baseCurrency !== "USD"
      ) {
        rawUsd *= 1 + currencyConfig.markupPercent / 100;
      }
      return {
        amount: applyRounding(rawUsd, currencyConfig.roundToNearest),
        usedLiveRate: true,
      };
    }

    const liveMultiplier = resolveRateFromMap(liveRates);
    const fallbackMultiplier =
      resolveRateFromMap(currencyConfig.fallbackRates) ??
      DEFAULT_FALLBACK_RATES[effectiveCurrency] ??
      1;

    const multiplier = liveMultiplier ?? fallbackMultiplier;
    const usedLiveRate = liveMultiplier !== null;

    let rawConverted = safeBaseUsd * multiplier;
    if (
      currencyConfig.markupPercent > 0 &&
      effectiveCurrency !== currencyConfig.baseCurrency
    ) {
      rawConverted *= 1 + currencyConfig.markupPercent / 100;
    }

    return {
      amount: applyRounding(rawConverted, currencyConfig.roundToNearest),
      usedLiveRate,
    };
  };

  if (currencyConfig.pricingMode === "manual") {
    const manualValue = manualMap[effectiveCurrency];
    if (typeof manualValue === "number" && manualValue > 0) {
      return {
        amount: manualValue,
        currency: effectiveCurrency,
        formatted: formatCurrencyAmount(manualValue, effectiveCurrency),
        mode: "manual",
        isFallback: false,
      };
    }

    // Graceful fallback when a package does not yet have a manual price for this currency
    const { amount } = computeConverted();
    return {
      amount,
      currency: effectiveCurrency,
      formatted: formatCurrencyAmount(amount, effectiveCurrency),
      mode: "manual",
      isFallback: true,
    };
  }

  // API exchange-rate mode
  const { amount, usedLiveRate } = computeConverted();
  return {
    amount,
    currency: effectiveCurrency,
    formatted: formatCurrencyAmount(amount, effectiveCurrency),
    mode: "api",
    isFallback: !usedLiveRate,
  };
}

/**
 * Resolves the effective NPR-per-1-USD exchange rate from any rates map
 * (whether USD-based or baseCurrency-based), avoiding distortion when baseCurrency !== "USD".
 */
export function resolveNprPerUsd(
  liveRates?: Record<string, number> | null,
  fallbackRates?: Record<string, number> | null,
  defaultRate = DEFAULT_FALLBACK_RATES.NPR
): number {
  const extract = (map: Record<string, number> | null | undefined): number | null => {
    if (!map) return null;
    const npr = Number(map.NPR);
    if (!Number.isFinite(npr) || npr <= 0) return null;
    const usd = Number(map.USD);
    if (Number.isFinite(usd) && usd > 0) {
      return npr / usd;
    }
    return npr;
  };
  return (
    extract(liveRates) ??
    extract(fallbackRates) ??
    (Number.isFinite(defaultRate) && defaultRate > 0
      ? defaultRate
      : DEFAULT_FALLBACK_RATES.NPR)
  );
}

/**
 * Helper to derive a consistent base USD price for existing Trip rows that may store NPR price, priceUsd, or currencyPrices.
 */
export function deriveTripBaseUsdPrice({
  priceNpr,
  priceUsd,
  currencyPrices,
  usdExchangeRate = 135,
}: {
  priceNpr: number;
  priceUsd?: number | null;
  currencyPrices?: Record<string, number> | null;
  usdExchangeRate?: number;
}): number {
  const map = parseTripCurrencyPrices(currencyPrices);
  if (map.USD && map.USD > 0) return map.USD;
  if (typeof priceUsd === "number" && priceUsd > 0) return priceUsd;
  const safeRate = usdExchangeRate > 0 ? usdExchangeRate : 135;
  return Math.max(1, Math.round(priceNpr / safeRate));
}
