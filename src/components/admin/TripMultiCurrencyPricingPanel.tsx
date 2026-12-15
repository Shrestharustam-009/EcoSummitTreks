"use client";

import { useState } from "react";
import Link from "next/link";
import { Coins, Plus, RefreshCw, Sparkles, Trash2 } from "lucide-react";
import { CountryFlag } from "@/components/icons/CountryFlag";
import {
  DEFAULT_FALLBACK_RATES,
  deriveTripBaseUsdPrice,
  formatCurrencyAmount,
  getCurrencyMeta,
  resolveNprPerUsd,
  SUPPORTED_CURRENCIES,
  type CurrencyConfigDTO,
  type SupportedCurrencyCode,
} from "@/lib/currency";

interface TripMultiCurrencyPricingPanelProps {
  currencyConfig: CurrencyConfigDTO;
  currencyPrices: Record<string, string>;
  basePriceNpr: string;
  basePriceUsd: string;
  disabled?: boolean;
  onChange: (next: Record<string, string>) => void;
}

export default function TripMultiCurrencyPricingPanel({
  currencyConfig,
  currencyPrices,
  basePriceNpr,
  basePriceUsd,
  disabled = false,
  onChange,
}: TripMultiCurrencyPricingPanelProps) {
  const [extraCurrencyCodes, setExtraCurrencyCodes] = useState<
    SupportedCurrencyCode[]
  >(() => {
    const enabledSet = new Set<string>(currencyConfig.enabledCurrencies);
    return Object.keys(currencyPrices).filter(
      (code): code is SupportedCurrencyCode =>
        !enabledSet.has(code) &&
        SUPPORTED_CURRENCIES.some((c) => c.code === code)
    );
  });

  const visibleCodes: SupportedCurrencyCode[] = Array.from(
    new Set<SupportedCurrencyCode>([
      ...currencyConfig.enabledCurrencies,
      ...extraCurrencyCodes,
    ])
  );

  const availableToAdd = SUPPORTED_CURRENCIES.filter(
    (c) => !visibleCodes.includes(c.code)
  );

  const [selectedToAdd, setSelectedToAdd] = useState<string>(
    availableToAdd[0]?.code ?? ""
  );

  const effectiveAddCode = availableToAdd.some((c) => c.code === selectedToAdd)
    ? selectedToAdd
    : (availableToAdd[0]?.code ?? "");

  const numericMap: Record<string, number> = {};
  for (const [k, v] of Object.entries(currencyPrices)) {
    const n = Number(v);
    if (Number.isFinite(n) && n > 0) numericMap[k] = Math.round(n);
  }

  const derivedUsd = deriveTripBaseUsdPrice({
    priceNpr: Number(basePriceNpr) || 145000,
    priceUsd: basePriceUsd.trim() ? Number(basePriceUsd) : null,
    currencyPrices: numericMap,
    usdExchangeRate: resolveNprPerUsd(
      undefined,
      currencyConfig.fallbackRates,
      135
    ),
  });

  function estimateConverted(code: SupportedCurrencyCode): number {
    const step = currencyConfig.roundToNearest || 1;
    const applyMarkup =
      currencyConfig.markupPercent > 0 && code !== currencyConfig.baseCurrency
        ? 1 + currencyConfig.markupPercent / 100
        : 1;
    if (code === "USD") {
      return Math.max(1, Math.round((derivedUsd * applyMarkup) / step) * step);
    }
    const rate =
      currencyConfig.fallbackRates[code] ?? DEFAULT_FALLBACK_RATES[code] ?? 1;
    const usdRate = currencyConfig.fallbackRates.USD || 1;
    const raw = derivedUsd * (rate / usdRate) * applyMarkup;
    return Math.max(1, Math.round(raw / step) * step);
  }

  function handleUpdatePrice(code: string, value: string) {
    const next = { ...currencyPrices };
    if (value.trim() === "") {
      delete next[code];
    } else {
      next[code] = value;
    }
    onChange(next);
  }

  function handleRemoveRow(code: SupportedCurrencyCode) {
    const next = { ...currencyPrices };
    delete next[code];
    onChange(next);
    if (!currencyConfig.enabledCurrencies.includes(code)) {
      setExtraCurrencyCodes((prev) => prev.filter((c) => c !== code));
    }
  }

  function handleAddCurrency() {
    if (!effectiveAddCode) return;
    const code = effectiveAddCode as SupportedCurrencyCode;
    if (!visibleCodes.includes(code)) {
      setExtraCurrencyCodes((prev) => [...prev, code]);
    }
    const est = estimateConverted(code);
    onChange({
      ...currencyPrices,
      [code]: String(est),
    });
  }

  function handleAutoFillEnabled() {
    const next = { ...currencyPrices };
    for (const code of currencyConfig.enabledCurrencies) {
      if (!next[code] || !next[code].trim()) {
        next[code] = String(estimateConverted(code));
      }
    }
    onChange(next);
  }

  const isManualActive = currencyConfig.pricingMode === "manual";

  return (
    <div className="rounded-2xl border border-slate-200 bg-[#f8fafc] p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200/80 pb-3.5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Coins className="h-4 w-4 text-[#104b87]" />
            <h3 className="font-heading text-base font-bold text-[#1c1917]">
              Multi-Currency Package Pricing
            </h3>
            {isManualActive ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                <Sparkles className="h-3 w-3" />
                Manual Mode — Active on Storefront
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#104b87]">
                <RefreshCw className="h-3 w-3" />
                API Mode — Stored &amp; Ready for Manual Mode
              </span>
            )}
          </div>
          <p className="text-xs text-[#57534d]">
            {isManualActive
              ? "Visitors see these exact per-currency prices on package cards, trip pages, and comparison tables. Leave any currency blank to fall back to automatic conversion."
              : "Live Exchange Rate API is currently active sitewide. You can pre-fill exact prices per currency here anytime so they activate instantly if you switch to Manual Mode."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!disabled && (
            <button
              type="button"
              onClick={handleAutoFillEnabled}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#104b87] hover:border-[#104b87] hover:bg-sky-50 cursor-pointer transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#f05e25]" />
              <span>Auto-Fill Blank Currencies</span>
            </button>
          )}
          <Link
            href="/admin/settings"
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition-colors"
          >
            Currency Settings →
          </Link>
        </div>
      </div>

      {/* Per-Currency Rows */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {visibleCodes.map((code) => {
          const meta = getCurrencyMeta(code);
          const value = currencyPrices[code] ?? "";
          const isEnabled = currencyConfig.enabledCurrencies.includes(code);
          const isBase = currencyConfig.baseCurrency === code;
          const est = estimateConverted(code);

          return (
            <div
              key={code}
              className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2 shadow-2xs"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <CountryFlag
                    countryCode={meta.countryCode}
                    className="h-3.5 w-5"
                    title={meta.name}
                  />
                  <span className="font-mono text-xs font-bold text-[#1c1917]">
                    {meta.code}
                  </span>
                  <span className="text-[11px] text-slate-500 truncate">
                    {meta.name}
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {isBase && (
                    <span className="rounded-full bg-[#f05e25]/15 px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#f05e25]">
                      Base
                    </span>
                  )}
                  {!isEnabled && (
                    <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold uppercase text-slate-500">
                      Hidden
                    </span>
                  )}
                  {!disabled && (value.trim() !== "" || !isEnabled) && (
                    <button
                      type="button"
                      onClick={() => handleRemoveRow(code)}
                      aria-label={`Clear ${code} price`}
                      title={
                        isEnabled ? `Clear ${code} price` : `Remove ${code}`
                      }
                      className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="relative flex items-center">
                <span className="pointer-events-none absolute left-3 font-mono text-xs font-semibold text-slate-500">
                  {meta.symbol}
                </span>
                <input
                  type="number"
                  min={0}
                  step={1}
                  disabled={disabled}
                  value={value}
                  onChange={(e) => handleUpdatePrice(code, e.target.value)}
                  placeholder={String(est)}
                  aria-label={`${meta.code} manual package price`}
                  className="w-full rounded-lg border border-slate-300 bg-white pl-12 pr-3 py-2 font-mono text-sm text-[#1c1917] placeholder:text-slate-400 focus:border-[#104b87] focus:outline-none focus:ring-2 focus:ring-[#104b87]/15 disabled:bg-slate-50"
                />
              </div>

              <p className="text-[11px] text-slate-500">
                {value.trim() && Number(value) > 0 ? (
                  <span className="font-medium text-emerald-700">
                    Exact:{" "}
                    <span className="font-mono">
                      {formatCurrencyAmount(Number(value), code)}
                    </span>
                  </span>
                ) : (
                  <span>
                    Fallback est.:{" "}
                    <span className="font-mono">
                      ~{formatCurrencyAmount(est, code)}
                    </span>
                  </span>
                )}
              </p>
            </div>
          );
        })}
      </div>

      {/* Add Additional Currency Selector */}
      {!disabled && availableToAdd.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <select
            aria-label="Add another currency"
            value={effectiveAddCode}
            onChange={(e) => setSelectedToAdd(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-[#1c1917] focus:border-[#104b87] focus:outline-none"
          >
            {availableToAdd.map((cur) => (
              <option key={cur.code} value={cur.code}>
                {cur.code} ({cur.symbol}) — {cur.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleAddCurrency}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-[#104b87] hover:text-[#104b87] cursor-pointer transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Currency Price</span>
          </button>
        </div>
      )}
    </div>
  );
}
