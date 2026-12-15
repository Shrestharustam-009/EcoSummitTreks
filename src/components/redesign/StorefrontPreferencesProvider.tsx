"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_LOCALIZATION_CONFIG,
  normalizeLanguageCode,
  translateUi,
  type LocalizationConfigDTO,
  type SupportedLanguageCode,
  type UiDictionaryKey,
} from "@/lib/localization";
import {
  DEFAULT_CURRENCY_CONFIG,
  DEFAULT_FALLBACK_RATES,
  deriveTripBaseUsdPrice,
  normalizeCurrencyCode,
  resolveNprPerUsd,
  resolveTripPrice,
  type CurrencyConfigDTO,
  type ResolvedTripPrice,
  type SupportedCurrencyCode,
} from "@/lib/currency";
import type { TripPriceDisplayMode } from "@/lib/types";

const STORAGE_LANG_KEY = "nst_storefront_lang";
const STORAGE_CURRENCY_KEY = "nst_storefront_currency";
const STORAGE_COMPARE_KEY = "nst_storefront_compare";
export const MAX_COMPARE_PACKAGES = 4;

export interface PricedTripLike {
  price: number;
  priceUsd?: number | null;
  priceEur?: number | null;
  currencyPrices?: Record<string, number> | null;
  priceDisplayMode?: TripPriceDisplayMode;
}

interface StorefrontPreferencesContextValue {
  localizationConfig: LocalizationConfigDTO;
  language: SupportedLanguageCode;
  setLanguage: (code: SupportedLanguageCode) => void;
  t: (key: UiDictionaryKey, fallback?: string) => string;

  currencyConfig: CurrencyConfigDTO;
  currency: SupportedCurrencyCode;
  setCurrency: (code: SupportedCurrencyCode) => void;
  rates: Record<string, number>;
  currencyEpoch: number;
  resolvePrice: (
    trip: PricedTripLike,
    overrideCurrency?: string,
    multiplier?: number
  ) => ResolvedTripPrice;
  formatPrice: (
    trip: PricedTripLike,
    overrideCurrency?: string,
    multiplier?: number
  ) => string;

  compareSlugs: string[];
  maxCompare: number;
  isComparing: (slug: string) => boolean;
  toggleCompare: (slug: string) => void;
  addCompare: (slug: string) => void;
  removeCompare: (slug: string) => void;
  clearCompare: () => void;
}

const defaultResolvePrice = (
  trip: PricedTripLike,
  overrideCurrency?: string,
  multiplier = 1
): ResolvedTripPrice => {
  const baseUsd = deriveTripBaseUsdPrice({
    priceNpr: trip.price,
    priceUsd: trip.priceUsd,
    currencyPrices: trip.currencyPrices,
  });
  const scaledManual =
    multiplier === 1 || !trip.currencyPrices
      ? trip.currencyPrices
      : Object.fromEntries(
          Object.entries(trip.currencyPrices).map(([k, v]) => [
            k,
            Math.round(v * multiplier),
          ])
        );
  return resolveTripPrice({
    baseUsdPrice: baseUsd * multiplier,
    currencyPrices: scaledManual,
    targetCurrency: overrideCurrency ?? DEFAULT_CURRENCY_CONFIG.baseCurrency,
    currencyConfig: DEFAULT_CURRENCY_CONFIG,
    liveRates: DEFAULT_FALLBACK_RATES,
  });
};

const StorefrontPreferencesContext =
  createContext<StorefrontPreferencesContextValue>({
    localizationConfig: DEFAULT_LOCALIZATION_CONFIG,
    language: DEFAULT_LOCALIZATION_CONFIG.defaultLanguage,
    setLanguage: () => {},
    t: (key, fallback) => translateUi("en", key) || fallback || key,
    currencyConfig: DEFAULT_CURRENCY_CONFIG,
    currency: DEFAULT_CURRENCY_CONFIG.baseCurrency,
    setCurrency: () => {},
    rates: DEFAULT_FALLBACK_RATES,
    currencyEpoch: 0,
    resolvePrice: defaultResolvePrice,
    formatPrice: (trip, overrideCurrency, multiplier) => {
      if (trip.priceDisplayMode === "HIDDEN") return "On Request";
      return defaultResolvePrice(trip, overrideCurrency, multiplier).formatted;
    },
    compareSlugs: [],
    maxCompare: MAX_COMPARE_PACKAGES,
    isComparing: () => false,
    toggleCompare: () => {},
    addCompare: () => {},
    removeCompare: () => {},
    clearCompare: () => {},
  });

// ─────────────────────────────────────────────────────────────────────────────
// Batched Client Translation Queue (for dynamic DB strings via /api/translate)
// ─────────────────────────────────────────────────────────────────────────────
const clientTranslationCache = new Map<string, string>();
const pendingQueues = new Map<
  SupportedLanguageCode,
  {
    texts: Set<string>;
    timer: ReturnType<typeof setTimeout> | null;
    listeners: Set<() => void>;
  }
>();

function requestBatchedTranslation(
  targetLang: SupportedLanguageCode,
  text: string,
  onDone: () => void
) {
  const trimmed = text.trim();
  if (!trimmed || targetLang === "en") return;
  const cacheKey = `${targetLang}:${trimmed}`;
  if (clientTranslationCache.has(cacheKey)) return;

  let bucket = pendingQueues.get(targetLang);
  if (!bucket) {
    bucket = { texts: new Set(), timer: null, listeners: new Set() };
    pendingQueues.set(targetLang, bucket);
  }
  bucket.texts.add(trimmed);
  bucket.listeners.add(onDone);

  if (bucket.timer) return;
  bucket.timer = setTimeout(async () => {
    const current = pendingQueues.get(targetLang);
    if (!current) return;
    pendingQueues.delete(targetLang);

    const allTexts = Array.from(current.texts);
    for (let i = 0; i < allTexts.length; i += 40) {
      const slice = allTexts.slice(i, i + 40);
      try {
        const res = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ targetLang, texts: slice }),
        });
        if (res.ok) {
          const json = (await res.json()) as {
            ok?: boolean;
            translations?: string[];
          };
          if (json.ok && Array.isArray(json.translations)) {
            slice.forEach((orig, idx) => {
              const translated = json.translations?.[idx] ?? orig;
              clientTranslationCache.set(`${targetLang}:${orig}`, translated);
            });
          }
        }
      } catch {
        // Keep original text on network error
      }
    }

    current.listeners.forEach((fn) => fn());
  }, 45);
}

/**
 * Optional batched dynamic-text translation hook for DB titles/excerpts.
 * Returns original English text immediately on SSR and when language === "en".
 */
export function useTranslatedText(text: string | null | undefined): string {
  const { language, localizationConfig } = useStorefrontPreferences();
  const [, setTick] = useState(0);
  const raw = text ?? "";
  const trimmed = raw.trim();

  const shouldTranslate =
    Boolean(trimmed) &&
    language !== "en" &&
    localizationConfig.enabledLanguages.includes(language);

  useEffect(() => {
    if (!shouldTranslate) return;
    const cacheKey = `${language}:${trimmed}`;
    if (clientTranslationCache.has(cacheKey)) return;
    let active = true;
    requestBatchedTranslation(language, trimmed, () => {
      if (active) setTick((v) => v + 1);
    });
    return () => {
      active = false;
    };
  }, [shouldTranslate, language, trimmed]);

  if (!shouldTranslate) return raw;
  return clientTranslationCache.get(`${language}:${trimmed}`) ?? raw;
}

export default function StorefrontPreferencesProvider({
  localizationConfig,
  currencyConfig,
  initialRates,
  usdExchangeRate = 135,
  children,
}: {
  localizationConfig: LocalizationConfigDTO;
  currencyConfig: CurrencyConfigDTO;
  initialRates: Record<string, number>;
  usdExchangeRate?: number;
  children: ReactNode;
}) {
  // Always initialize from SSR props so initial hydration matches 100%
  const [language, setLanguageState] = useState<SupportedLanguageCode>(
    localizationConfig.defaultLanguage
  );
  const [currency, setCurrencyState] = useState<SupportedCurrencyCode>(
    currencyConfig.baseCurrency
  );
  const [currencyEpoch, setCurrencyEpoch] = useState(0);
  const [rates, setRates] = useState<Record<string, number>>(initialRates);
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate persisted visitor preferences cleanly after mount
  useEffect(() => {
    try {
      const savedLang = normalizeLanguageCode(
        window.localStorage.getItem(STORAGE_LANG_KEY)
      );
      if (savedLang && localizationConfig.enabledLanguages.includes(savedLang)) {
        setLanguageState(savedLang);
      }

      const savedCurrency = normalizeCurrencyCode(
        window.localStorage.getItem(STORAGE_CURRENCY_KEY)
      );
      if (
        savedCurrency &&
        currencyConfig.enabledCurrencies.includes(savedCurrency)
      ) {
        setCurrencyState(savedCurrency);
      }

      const savedCompareRaw = window.localStorage.getItem(STORAGE_COMPARE_KEY);
      if (savedCompareRaw) {
        const parsed = JSON.parse(savedCompareRaw) as unknown;
        if (Array.isArray(parsed)) {
          const valid = Array.from(
            new Set(
              parsed
                .filter((s): s is string => typeof s === "string" && s.trim().length > 0)
                .map((s) => s.trim())
            )
          ).slice(0, MAX_COMPARE_PACKAGES);
          setCompareSlugs(valid);
        }
      }
    } catch {
      // Ignore storage access failures in private browsing modes
    }
    setHydrated(true);
  }, [
    localizationConfig.enabledLanguages,
    currencyConfig.enabledCurrencies,
  ]);

  // Keep <html lang> synced with active language
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = language;
    }
  }, [language]);

  // Keep SSR-revalidated rates, language, and currency in sync if admin updates settings
  useEffect(() => {
    if (initialRates && Object.keys(initialRates).length > 0) {
      setRates(initialRates);
    }
  }, [initialRates]);

  useEffect(() => {
    if (!localizationConfig.enabledLanguages.includes(language)) {
      setLanguageState(localizationConfig.defaultLanguage);
    }
  }, [localizationConfig.enabledLanguages, localizationConfig.defaultLanguage, language]);

  useEffect(() => {
    if (!currencyConfig.enabledCurrencies.includes(currency)) {
      setCurrencyState(currencyConfig.baseCurrency);
    }
  }, [currencyConfig.enabledCurrencies, currencyConfig.baseCurrency, currency]);

  // Only fetch exchange rates on mount if SSR did not already hydrate them
  useEffect(() => {
    if (initialRates && Object.keys(initialRates).length > 0) return;
    let active = true;
    fetch("/api/currency/rates")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json?.ok || !json.rates) return;
        setRates(json.rates);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [initialRates]);

  // Persist compare queue once hydrated
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_COMPARE_KEY,
        JSON.stringify(compareSlugs)
      );
    } catch {
      // Ignore storage errors
    }
  }, [compareSlugs, hydrated]);

  const setLanguage = useCallback(
    (code: SupportedLanguageCode) => {
      if (!localizationConfig.enabledLanguages.includes(code)) return;
      setLanguageState(code);
      try {
        window.localStorage.setItem(STORAGE_LANG_KEY, code);
      } catch {
        // Ignore storage errors
      }
    },
    [localizationConfig.enabledLanguages]
  );

  const setCurrency = useCallback(
    (code: SupportedCurrencyCode) => {
      if (!currencyConfig.enabledCurrencies.includes(code)) return;
      setCurrencyState(code);
      setCurrencyEpoch((prev) => prev + 1);
      try {
        window.localStorage.setItem(STORAGE_CURRENCY_KEY, code);
      } catch {
        // Ignore storage errors
      }
    },
    [currencyConfig.enabledCurrencies]
  );

  const t = useCallback(
    (key: UiDictionaryKey, fallback?: string): string => {
      const val = translateUi(language, key);
      return val || fallback || key;
    },
    [language]
  );

  const resolvePrice = useCallback(
    (
      trip: PricedTripLike,
      overrideCurrency?: string,
      multiplier = 1
    ): ResolvedTripPrice => {
      const safeMultiplier =
        Number.isFinite(multiplier) && multiplier > 0 ? multiplier : 1;
      const baseUsd = deriveTripBaseUsdPrice({
        priceNpr: trip.price,
        priceUsd: trip.priceUsd,
        currencyPrices: trip.currencyPrices,
        usdExchangeRate: resolveNprPerUsd(
          rates,
          currencyConfig.fallbackRates,
          usdExchangeRate || 135
        ),
      });

      const scaledManualPrices =
        safeMultiplier === 1 || !trip.currencyPrices
          ? trip.currencyPrices
          : Object.fromEntries(
              Object.entries(trip.currencyPrices).map(([k, v]) => [
                k,
                Math.round(v * safeMultiplier),
              ])
            );

      return resolveTripPrice({
        baseUsdPrice: baseUsd * safeMultiplier,
        currencyPrices: scaledManualPrices,
        targetCurrency: overrideCurrency ?? currency,
        currencyConfig,
        liveRates: rates,
      });
    },
    [currency, currencyConfig, rates, usdExchangeRate]
  );

  const formatPrice = useCallback(
    (
      trip: PricedTripLike,
      overrideCurrency?: string,
      multiplier = 1
    ): string => {
      if (trip.priceDisplayMode === "HIDDEN") return "On Request";
      return resolvePrice(trip, overrideCurrency, multiplier).formatted;
    },
    [resolvePrice]
  );

  const isComparing = useCallback(
    (slug: string) => compareSlugs.includes(slug),
    [compareSlugs]
  );

  const addCompare = useCallback((slug: string) => {
    const clean = slug.trim();
    if (!clean) return;
    setCompareSlugs((prev) => {
      if (prev.includes(clean)) return prev;
      if (prev.length >= MAX_COMPARE_PACKAGES) return prev;
      return [...prev, clean];
    });
  }, []);

  const removeCompare = useCallback((slug: string) => {
    setCompareSlugs((prev) => prev.filter((s) => s !== slug));
  }, []);

  const toggleCompare = useCallback((slug: string) => {
    const clean = slug.trim();
    if (!clean) return;
    setCompareSlugs((prev) => {
      if (prev.includes(clean)) {
        return prev.filter((s) => s !== clean);
      }
      if (prev.length >= MAX_COMPARE_PACKAGES) {
        return prev;
      }
      return [...prev, clean];
    });
  }, []);

  const clearCompare = useCallback(() => {
    setCompareSlugs([]);
  }, []);

  const value = useMemo<StorefrontPreferencesContextValue>(
    () => ({
      localizationConfig,
      language,
      setLanguage,
      t,
      currencyConfig,
      currency,
      setCurrency,
      rates,
      currencyEpoch,
      resolvePrice,
      formatPrice,
      compareSlugs,
      maxCompare: MAX_COMPARE_PACKAGES,
      isComparing,
      toggleCompare,
      addCompare,
      removeCompare,
      clearCompare,
    }),
    [
      localizationConfig,
      language,
      setLanguage,
      t,
      currencyConfig,
      currency,
      setCurrency,
      rates,
      currencyEpoch,
      resolvePrice,
      formatPrice,
      compareSlugs,
      isComparing,
      toggleCompare,
      addCompare,
      removeCompare,
      clearCompare,
    ]
  );

  return (
    <StorefrontPreferencesContext.Provider value={value}>
      {children}
    </StorefrontPreferencesContext.Provider>
  );
}

export function useStorefrontPreferences(): StorefrontPreferencesContextValue {
  return useContext(StorefrontPreferencesContext);
}
