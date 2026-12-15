"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Coins,
  Globe,
  Languages,
  Loader2,
  RefreshCw,
  Save,
  Sliders,
  Sparkles,
} from "lucide-react";
import { authFetch } from "@/lib/auth/client";
import { CountryFlag } from "@/components/icons/CountryFlag";
import {
  SUPPORTED_LANGUAGES,
  type LocalizationConfigDTO,
  type SupportedLanguageCode,
} from "@/lib/localization";
import {
  DEFAULT_FALLBACK_RATES,
  formatCurrencyAmount,
  SUPPORTED_CURRENCIES,
  type CurrencyConfigDTO,
  type CurrencyPricingMode,
  type SupportedCurrencyCode,
} from "@/lib/currency";
import AdminShell, { type AdminIdentityDTO } from "./AdminShell";

const INPUT_CLS =
  "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#1c1917] placeholder:text-slate-400 focus:border-[#104b87] focus:outline-none focus:ring-2 focus:ring-[#104b87]/15";

const LABEL_CLS =
  "block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5";

const ROUNDING_OPTIONS = [
  { value: 1, label: "Exact (Nearest 1)" },
  { value: 5, label: "Nearest 5" },
  { value: 10, label: "Nearest 10" },
  { value: 50, label: "Nearest 50" },
  { value: 100, label: "Nearest 100" },
];

export default function AdminSettingsClient({
  admin,
  permissions,
  initialLocalizationConfig,
  initialCurrencyConfig,
}: {
  admin: AdminIdentityDTO;
  permissions: readonly string[];
  initialLocalizationConfig: LocalizationConfigDTO;
  initialCurrencyConfig: CurrencyConfigDTO;
}) {
  const router = useRouter();

  const [localization, setLocalization] = useState<LocalizationConfigDTO>(
    initialLocalizationConfig
  );
  const [currency, setCurrency] = useState<CurrencyConfigDTO>(
    initialCurrencyConfig
  );
  const [markupInput, setMarkupInput] = useState<string>(
    String(initialCurrencyConfig.markupPercent ?? 0)
  );
  const [fallbackDrafts, setFallbackDrafts] = useState<Record<string, string>>(
    () => {
      const init: Record<string, string> = {};
      for (const cur of SUPPORTED_CURRENCIES) {
        const rate =
          initialCurrencyConfig.fallbackRates[cur.code] ??
          DEFAULT_FALLBACK_RATES[cur.code] ??
          1;
        init[cur.code] = String(rate);
      }
      return init;
    }
  );

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const [syncingRates, setSyncingRates] = useState(false);
  const [livePreview, setLivePreview] = useState<{
    source: "live" | "fallback";
    baseCurrency: string;
    rates: Record<string, number>;
    updatedAt: string;
  } | null>(null);

  function toggleLanguage(code: SupportedLanguageCode) {
    setLocalization((prev) => {
      const exists = prev.enabledLanguages.includes(code);
      if (exists) {
        if (prev.enabledLanguages.length <= 1) return prev;
        const nextEnabled = prev.enabledLanguages.filter((c) => c !== code);
        const nextDefault =
          prev.defaultLanguage === code ? nextEnabled[0] : prev.defaultLanguage;
        return {
          defaultLanguage: nextDefault,
          enabledLanguages: nextEnabled,
        };
      }
      return {
        ...prev,
        enabledLanguages: [...prev.enabledLanguages, code],
      };
    });
  }

  function setDefaultLanguage(code: SupportedLanguageCode) {
    setLocalization((prev) => ({
      defaultLanguage: code,
      enabledLanguages: prev.enabledLanguages.includes(code)
        ? prev.enabledLanguages
        : [code, ...prev.enabledLanguages],
    }));
  }

  function toggleCurrency(code: SupportedCurrencyCode) {
    setCurrency((prev) => {
      const exists = prev.enabledCurrencies.includes(code);
      if (exists) {
        if (prev.enabledCurrencies.length <= 1 || prev.baseCurrency === code) {
          return prev;
        }
        return {
          ...prev,
          enabledCurrencies: prev.enabledCurrencies.filter((c) => c !== code),
        };
      }
      return {
        ...prev,
        enabledCurrencies: [...prev.enabledCurrencies, code],
      };
    });
  }

  function setBaseCurrency(code: SupportedCurrencyCode) {
    setCurrency((prev) => ({
      ...prev,
      baseCurrency: code,
      enabledCurrencies: prev.enabledCurrencies.includes(code)
        ? prev.enabledCurrencies
        : [code, ...prev.enabledCurrencies],
    }));
  }

  function setPricingMode(mode: CurrencyPricingMode) {
    setCurrency((prev) => ({ ...prev, pricingMode: mode }));
  }

  async function handleTestRefreshRates() {
    setSyncingRates(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/currency/rates?refresh=1", {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Unable to fetch exchange rates");
      }
      setLivePreview({
        source: json.source === "live" ? "live" : "fallback",
        baseCurrency: json.baseCurrency,
        rates: json.rates,
        updatedAt: json.updatedAt,
      });
      setCurrency((prev) => ({
        ...prev,
        lastSyncedAt: json.updatedAt,
      }));
      setStatusMsg({
        type: "ok",
        text:
          json.source === "live"
            ? `Live exchange rates synced successfully (base ${json.baseCurrency}).`
            : "Live API unreachable right now — showing configured fallback rates.",
      });
    } catch (err) {
      setStatusMsg({
        type: "err",
        text:
          err instanceof Error
            ? err.message
            : "Failed to test exchange rate provider.",
      });
    } finally {
      setSyncingRates(false);
    }
  }

  function handleApplyLiveRatesToFallbacks() {
    if (!livePreview) return;
    // Normalize synced live rates back to "per 1 USD" so the fallback table stays USD-referenced
    // even when the active baseCurrency is non-USD.
    const liveUsdRate =
      typeof livePreview.rates.USD === "number" && livePreview.rates.USD > 0
        ? livePreview.rates.USD
        : 1;
    setFallbackDrafts((prev) => {
      const next = { ...prev };
      for (const cur of SUPPORTED_CURRENCIES) {
        if (cur.code === "USD") {
          next[cur.code] = "1";
          continue;
        }
        const val = livePreview.rates[cur.code];
        if (typeof val === "number" && val > 0) {
          const perUsd = val / liveUsdRate;
          next[cur.code] = String(Math.round(perUsd * 10000) / 10000);
        }
      }
      return next;
    });
    setStatusMsg({
      type: "ok",
      text: "Copied synced live rates (normalized per 1 USD) into the fallback table. Click Save Settings to persist.",
    });
  }

  async function handleSave() {
    setSaving(true);
    setStatusMsg(null);
    try {
      const fallbackRates: Record<string, number> = {};
      for (const cur of SUPPORTED_CURRENCIES) {
        const parsed = Number(fallbackDrafts[cur.code]);
        fallbackRates[cur.code] =
          Number.isFinite(parsed) && parsed > 0
            ? parsed
            : DEFAULT_FALLBACK_RATES[cur.code];
      }

      const parsedMarkup = Number(markupInput);
      const safeMarkup =
        Number.isFinite(parsedMarkup) && parsedMarkup >= 0 && parsedMarkup <= 50
          ? Math.round(parsedMarkup * 100) / 100
          : 0;

      const payload = {
        localizationConfig: localization,
        currencyConfig: {
          ...currency,
          markupPercent: safeMarkup,
          fallbackRates,
        },
      };

      const res = await authFetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Could not save settings");
      }

      setLocalization(json.localizationConfig);
      setCurrency(json.currencyConfig);
      setMarkupInput(String(json.currencyConfig.markupPercent ?? 0));
      setStatusMsg({
        type: "ok",
        text: "Languages & Currency settings saved and storefront caches revalidated.",
      });
      router.refresh();
    } catch (err) {
      setStatusMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Save failed",
      });
    } finally {
      setSaving(false);
    }
  }

  const sampleBaseAmount = 1890;

  return (
    <AdminShell
      admin={admin}
      permissions={permissions}
      title="Languages & Currency"
      subtitle="Control which frontend languages (with vector country flags) and currencies visitors can use, plus switch between Live Exchange Rate API and Manual Per-Package pricing."
      actions={
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/seo"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition-colors"
          >
            <Globe className="h-3.5 w-3.5 text-[#104b87]" />
            SEO &amp; Contact Settings
          </Link>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#104b87] hover:bg-[#0d3d6e] px-4 py-2.5 text-sm font-semibold text-white shadow-sm disabled:opacity-60 cursor-pointer transition-colors"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>{saving ? "Saving..." : "Save Settings"}</span>
          </button>
        </div>
      }
    >
      {statusMsg && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            statusMsg.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-rose-200 bg-rose-50 text-rose-900"
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {/* 1. ALLOWED FRONTEND LANGUAGES */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#f05e25]">
              <Languages className="h-3.5 w-3.5" />
              <span>Localization Control</span>
            </div>
            <h2 className="font-heading text-xl font-bold text-[#1c1917]">
              Allowed Frontend Languages ({localization.enabledLanguages.length} active)
            </h2>
            <p className="text-sm text-[#57534d]">
              Only checked languages appear in the storefront language switcher and are accepted by <code>/api/translate</code>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setLocalization((prev) => ({
                  defaultLanguage: prev.defaultLanguage,
                  enabledLanguages: Array.from(
                    new Set<SupportedLanguageCode>([
                      prev.defaultLanguage,
                      "en",
                      "fr",
                      "de",
                      "es",
                      "ja",
                      "ne",
                    ])
                  ),
                }))
              }
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Core 6
            </button>
            <button
              type="button"
              onClick={() =>
                setLocalization((prev) => ({
                  ...prev,
                  enabledLanguages: SUPPORTED_LANGUAGES.map((l) => l.code),
                }))
              }
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Enable All 12
            </button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const checked = localization.enabledLanguages.includes(lang.code);
            const isDefault = localization.defaultLanguage === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => toggleLanguage(lang.code)}
                className={`group flex items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                  checked
                    ? "border-[#104b87] bg-sky-50/65 ring-1 ring-[#104b87]/15"
                    : "border-slate-200 bg-[#f8fafc] hover:border-slate-300 hover:bg-white"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <CountryFlag
                    countryCode={lang.countryCode}
                    className="h-4.5 w-6.5 shadow-xs"
                    title={lang.label}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-semibold text-[#1c1917] truncate">
                        {lang.label}
                      </span>
                      <span className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700">
                        {lang.short}
                      </span>
                    </div>
                    <p className="text-xs text-[#57534d] truncate">
                      {lang.nativeLabel}
                      {isDefault ? " · Default" : ""}
                    </p>
                  </div>
                </div>

                <span
                  className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-colors ${
                    checked
                      ? "border-[#104b87] bg-[#104b87] text-white"
                      : "border-slate-300 bg-white"
                  }`}
                >
                  {checked && <Check className="h-3 w-3" />}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-4 pt-2 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="default-language-select" className={LABEL_CLS}>
              Default Storefront Language
            </label>
            <select
              id="default-language-select"
              value={localization.defaultLanguage}
              onChange={(e) =>
                setDefaultLanguage(e.target.value as SupportedLanguageCode)
              }
              className={INPUT_CLS}
            >
              {SUPPORTED_LANGUAGES.filter((l) =>
                localization.enabledLanguages.includes(l.code)
              ).map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label} — {lang.nativeLabel} ({lang.short})
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-[#57534d]">
              First-time visitors default to this language until they pick another from the header selector.
            </p>
          </div>
        </div>
      </section>

      {/* 2. ALLOWED FRONTEND CURRENCIES */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#f05e25]">
              <Coins className="h-3.5 w-3.5" />
              <span>Multi-Currency Storefront</span>
            </div>
            <h2 className="font-heading text-xl font-bold text-[#1c1917]">
              Allowed Frontend Currencies ({currency.enabledCurrencies.length} active)
            </h2>
            <p className="text-sm text-[#57534d]">
              Choose which currencies visitors can switch between on trek cards, trip details, and the comparison matrix.
            </p>
          </div>

          <div className="w-full sm:w-64">
            <label htmlFor="base-currency-select" className={LABEL_CLS}>
              Base Currency
            </label>
            <select
              id="base-currency-select"
              value={currency.baseCurrency}
              onChange={(e) =>
                setBaseCurrency(e.target.value as SupportedCurrencyCode)
              }
              className={INPUT_CLS}
            >
              {SUPPORTED_CURRENCIES.map((cur) => (
                <option key={cur.code} value={cur.code}>
                  {cur.code} ({cur.symbol}) — {cur.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {SUPPORTED_CURRENCIES.map((cur) => {
            const checked = currency.enabledCurrencies.includes(cur.code);
            const isBase = currency.baseCurrency === cur.code;
            return (
              <button
                key={cur.code}
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => toggleCurrency(cur.code)}
                className={`flex items-center justify-between gap-2.5 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                  checked
                    ? "border-[#104b87] bg-sky-50/65 ring-1 ring-[#104b87]/15"
                    : "border-slate-200 bg-[#f8fafc] hover:border-slate-300 hover:bg-white"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <CountryFlag
                    countryCode={cur.countryCode}
                    className="h-4 w-6"
                    title={cur.name}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-bold text-[#1c1917]">
                        {cur.code}
                      </span>
                      <span className="text-xs font-semibold text-[#104b87]">
                        {cur.symbol}
                      </span>
                      {isBase && (
                        <span className="rounded-full bg-[#f05e25]/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#f05e25]">
                          Base
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#57534d] truncate">
                      {cur.name}
                    </p>
                  </div>
                </div>

                <span
                  className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border ${
                    checked
                      ? "border-[#104b87] bg-[#104b87] text-white"
                      : "border-slate-300 bg-white"
                  }`}
                >
                  {checked && <Check className="h-3 w-3" />}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. CURRENCY PRICING MODE SWITCHER */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-4">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#f05e25]">
            <Sliders className="h-3.5 w-3.5" />
            <span>Dual-Mode Pricing Engine</span>
          </div>
          <h2 className="mt-1 font-heading text-xl font-bold text-[#1c1917]">
            Currency Pricing Mode
          </h2>
          <p className="text-sm text-[#57534d]">
            Switch globally between automated live exchange-rate conversion or exact manual standard prices entered per package.
          </p>
        </div>

        <div
          role="radiogroup"
          aria-label="Currency Pricing Mode"
          className="grid gap-4 md:grid-cols-2"
        >
          {/* Mode 1: Live Exchange Rate API */}
          <button
            type="button"
            role="radio"
            aria-checked={currency.pricingMode === "api"}
            onClick={() => setPricingMode("api")}
            className={`rounded-2xl border p-5 text-left transition-all cursor-pointer ${
              currency.pricingMode === "api"
                ? "border-[#104b87] bg-sky-50/70 ring-2 ring-[#104b87]/15"
                : "border-slate-200 bg-[#f8fafc] hover:border-slate-300 hover:bg-white"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#104b87]">
                  <RefreshCw className="h-3 w-3" />
                  Automatic Conversion
                </span>
                <h3 className="font-heading text-base font-bold text-[#1c1917]">
                  Live Exchange Rate API
                </h3>
              </div>
              <span
                className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
                  currency.pricingMode === "api"
                    ? "border-[#104b87] bg-[#104b87] text-white"
                    : "border-slate-300 bg-white"
                }`}
              >
                {currency.pricingMode === "api" && <Check className="h-3 w-3" />}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#57534d]">
              Automatically converts each package&apos;s base price using 6-hour cached live exchange rates, with optional FX markup % and clean rounding.
            </p>
          </button>

          {/* Mode 2: Manual Standard Price per Package */}
          <button
            type="button"
            role="radio"
            aria-checked={currency.pricingMode === "manual"}
            onClick={() => setPricingMode("manual")}
            className={`rounded-2xl border p-5 text-left transition-all cursor-pointer ${
              currency.pricingMode === "manual"
                ? "border-[#104b87] bg-sky-50/70 ring-2 ring-[#104b87]/15"
                : "border-slate-200 bg-[#f8fafc] hover:border-slate-300 hover:bg-white"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                  <Sparkles className="h-3 w-3" />
                  Exact Package Tariffs
                </span>
                <h3 className="font-heading text-base font-bold text-[#1c1917]">
                  Manual Standard Price per Package
                </h3>
              </div>
              <span
                className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
                  currency.pricingMode === "manual"
                    ? "border-[#104b87] bg-[#104b87] text-white"
                    : "border-slate-300 bg-white"
                }`}
              >
                {currency.pricingMode === "manual" && (
                  <Check className="h-3 w-3" />
                )}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#57534d]">
              Enter exact round prices per currency inside each Trip editor (e.g. $1,890 USD, €1,750 EUR, £1,490 GBP). Fallback rates only apply if a trip leaves a currency blank.
            </p>
          </button>
        </div>

        {/* Mode-specific contextual banner */}
        {currency.pricingMode === "manual" ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50/75 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-amber-950">
                Manual Per-Package Pricing is Active
              </p>
              <p className="text-xs text-amber-900/85">
                Set exact prices for{" "}
                <strong>{currency.enabledCurrencies.join(", ")}</strong> inside
                each package&apos;s <strong>Cost &amp; Departures</strong> tab.
                Any currency left blank on a trip automatically falls back to
                converted rates below so prices never show empty or zero.
              </p>
            </div>
            <Link
              href="/admin/trips"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#104b87] hover:bg-[#0d3d6e] px-3.5 py-2 text-xs font-semibold text-white transition-colors"
            >
              <span>Manage Trip Prices</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="rounded-2xl border border-sky-200 bg-sky-50/60 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#0c2d52]">
                  Live Exchange Rate Sync Preview
                </p>
                <p className="text-xs text-slate-600">
                  Server-cached for 6 hours via{" "}
                  <code>/api/currency/rates</code>.{" "}
                  {currency.lastSyncedAt && (
                    <span>
                      Last synced:{" "}
                      <span className="font-mono">
                        {new Date(currency.lastSyncedAt).toLocaleString()}
                      </span>
                    </span>
                  )}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {livePreview && livePreview.source === "live" && (
                  <button
                    type="button"
                    onClick={handleApplyLiveRatesToFallbacks}
                    className="rounded-xl border border-sky-300 bg-white px-3 py-2 text-xs font-semibold text-[#104b87] hover:bg-sky-50 cursor-pointer transition-colors"
                  >
                    Copy Live Rates to Fallbacks
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleTestRefreshRates}
                  disabled={syncingRates}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#104b87] hover:bg-[#0d3d6e] px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-60 cursor-pointer transition-colors"
                >
                  {syncingRates ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {syncingRates ? "Syncing..." : "Test & Refresh Rates"}
                  </span>
                </button>
              </div>
            </div>

            {livePreview && (
              <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-5 pt-1">
                {currency.enabledCurrencies.map((code) => {
                  const rate = livePreview.rates[code] ?? 1;
                  const markup = Number(markupInput) || 0;
                  const step = currency.roundToNearest || 1;
                  const usdRate = livePreview.rates.USD || 1;
                  const raw =
                    code === "USD"
                      ? sampleBaseAmount
                      : sampleBaseAmount *
                        (rate / usdRate) *
                        (code === currency.baseCurrency ? 1 : 1 + markup / 100);
                  const rounded = Math.max(1, Math.round(raw / step) * step);
                  return (
                    <div
                      key={code}
                      className="rounded-xl border border-sky-200/80 bg-white px-3 py-2.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-bold text-[#1c1917]">
                          {code}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500">
                          ×{rate}
                        </span>
                      </div>
                      <p className="mt-1 font-mono text-xs font-semibold text-[#104b87]">
                        $1,890 → {formatCurrencyAmount(rounded, code)}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* API Provider, Markup %, Rounding */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-1">
            <label htmlFor="api-provider-url" className={LABEL_CLS}>
              Exchange Rate API URL
            </label>
            <input
              id="api-provider-url"
              type="url"
              value={currency.apiProviderUrl ?? ""}
              onChange={(e) =>
                setCurrency((prev) => ({
                  ...prev,
                  apiProviderUrl: e.target.value,
                }))
              }
              placeholder="https://open.er-api.com/v6/latest/{base}"
              className={`${INPUT_CLS} font-mono text-xs`}
            />
            <p className="mt-1 text-[11px] text-[#57534d]">
              Use <code>{"{base}"}</code> as the base currency placeholder.
            </p>
          </div>

          <div>
            <label htmlFor="markup-percent-input" className={LABEL_CLS}>
              FX Conversion Markup (%)
            </label>
            <input
              id="markup-percent-input"
              type="number"
              step="0.5"
              min={0}
              max={50}
              value={markupInput}
              onChange={(e) => setMarkupInput(e.target.value)}
              className={`${INPUT_CLS} font-mono`}
            />
            <p className="mt-1 text-[11px] text-[#57534d]">
              Optional buffer (0–50%) applied only to converted non-base currencies.
            </p>
          </div>

          <div>
            <label htmlFor="rounding-select" className={LABEL_CLS}>
              Converted Price Rounding
            </label>
            <select
              id="rounding-select"
              value={currency.roundToNearest}
              onChange={(e) =>
                setCurrency((prev) => ({
                  ...prev,
                  roundToNearest: Number(e.target.value) || 1,
                }))
              }
              className={INPUT_CLS}
            >
              {ROUNDING_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-[#57534d]">
              Keeps converted storefront tariffs clean and readable.
            </p>
          </div>
        </div>

        {/* Editable Fallback Rates Table */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <div>
            <h3 className="font-heading text-base font-bold text-[#1c1917]">
              Fallback Exchange Rates (Per 1 USD)
            </h3>
            <p className="text-xs text-[#57534d]">
              Used automatically if the live exchange rate API is unreachable, or in Manual Mode whenever a trip has no manual price for a currency.
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-4 py-2.5">Currency</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Fallback Rate (per 1 USD)</th>
                  <th className="px-4 py-2.5">Sample ($1,890 USD)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {SUPPORTED_CURRENCIES.map((cur) => {
                  const enabled = currency.enabledCurrencies.includes(cur.code);
                  const rateVal =
                    Number(fallbackDrafts[cur.code]) ||
                    DEFAULT_FALLBACK_RATES[cur.code];
                  const usdDraftRate = Number(fallbackDrafts.USD) || 1;
                  const normalizedRate = rateVal / usdDraftRate;
                  const markupNum = Number(markupInput);
                  const markupMult =
                    cur.code !== currency.baseCurrency &&
                    Number.isFinite(markupNum) &&
                    markupNum > 0
                      ? 1 + markupNum / 100
                      : 1;
                  const step = currency.roundToNearest || 1;
                  const previewVal = Math.max(
                    1,
                    Math.round((sampleBaseAmount * normalizedRate * markupMult) / step) *
                      step
                  );
                  return (
                    <tr
                      key={cur.code}
                      className={enabled ? "bg-white" : "bg-slate-50/50 opacity-70"}
                    >
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <CountryFlag
                            countryCode={cur.countryCode}
                            className="h-3.5 w-5"
                          />
                          <span className="font-mono font-bold text-[#1c1917]">
                            {cur.code}
                          </span>
                          <span className="text-xs text-slate-500">
                            {cur.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5">
                        {enabled ? (
                          <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                            Enabled
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                            Hidden
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 w-44">
                        <input
                          type="number"
                          step="0.0001"
                          min="0.0001"
                          value={fallbackDrafts[cur.code] ?? ""}
                          onChange={(e) =>
                            setFallbackDrafts((prev) => ({
                              ...prev,
                              [cur.code]: e.target.value,
                            }))
                          }
                          className="w-36 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-[#1c1917] focus:border-[#104b87] focus:outline-none"
                        />
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs text-slate-700">
                        {formatCurrencyAmount(previewVal, cur.code)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#104b87] hover:bg-[#0d3d6e] px-5 py-2.5 text-sm font-semibold text-white shadow-sm disabled:opacity-60 cursor-pointer transition-colors"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          <span>{saving ? "Saving..." : "Save Languages & Currency"}</span>
        </button>
      </div>
    </AdminShell>
  );
}
