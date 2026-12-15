"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import { CountryFlag } from "@/components/icons/CountryFlag";
import {
  getCurrencyMeta,
  type SupportedCurrencyCode,
} from "@/lib/currency";
import {
  useStorefrontPreferences,
  type PricedTripLike,
} from "./StorefrontPreferencesProvider";

interface TripPriceDisplayProps {
  trip: PricedTripLike;
  variant?: "card" | "detail" | "dusk" | "compact";
  multiplier?: number;
  prefix?: string;
  showInlineSwitcher?: boolean;
  selectedCurrency?: SupportedCurrencyCode;
  onCurrencyChange?: (code: SupportedCurrencyCode) => void;
  className?: string;
  priceClassName?: string;
}

export default function TripPriceDisplay({
  trip,
  variant = "card",
  multiplier = 1,
  prefix = "",
  showInlineSwitcher = true,
  selectedCurrency,
  onCurrencyChange,
  className = "",
  priceClassName = "",
}: TripPriceDisplayProps) {
  const {
    currency: globalCurrency,
    currencyConfig,
    currencyEpoch,
    resolvePrice,
  } = useStorefrontPreferences();

  const [localCurrency, setLocalCurrency] =
    useState<SupportedCurrencyCode | null>(null);
  const [open, setOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<{
    top: number;
    left: number;
    openUp: boolean;
  } | null>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Reset uncontrolled per-package overrides whenever the user switches the global header currency
  useEffect(() => {
    setLocalCurrency(null);
  }, [currencyEpoch]);

  useEffect(() => {
    if (!open) return;

    const updatePosition = () => {
      const btn = triggerRef.current;
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      const menuWidth = 176;
      const estimatedHeight = Math.min(
        260,
        currencyConfig.enabledCurrencies.length * 36 + 16
      );
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUp = spaceBelow < estimatedHeight + 12 && rect.top > estimatedHeight;
      const left = Math.max(
        10,
        Math.min(rect.left, window.innerWidth - menuWidth - 10)
      );
      const top = openUp ? rect.top - 6 : rect.bottom + 6;
      setMenuPos({ top, left, openUp });
    };

    updatePosition();

    const handleOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const handleScrollOrResize = () => setOpen(false);

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    window.addEventListener("scroll", handleScrollOrResize, { passive: true });
    window.addEventListener("resize", handleScrollOrResize);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
      window.removeEventListener("scroll", handleScrollOrResize);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [open, currencyConfig.enabledCurrencies.length]);

  if (trip.priceDisplayMode === "HIDDEN") {
    return (
      <span
        className={`font-display font-bold ${
          variant === "dusk" ? "text-[#88BFA1]" : "text-[#15201B]"
        } ${priceClassName} ${className}`}
      >
        On Request
      </span>
    );
  }

  const activeCurrency: SupportedCurrencyCode =
    selectedCurrency ?? localCurrency ?? globalCurrency;

  const resolved = resolvePrice(trip, activeCurrency, multiplier);
  const canSwitch =
    showInlineSwitcher && currencyConfig.enabledCurrencies.length > 1;

  const handleSelect = (code: SupportedCurrencyCode) => {
    if (onCurrencyChange) {
      onCurrencyChange(code);
    } else {
      setLocalCurrency(code);
    }
    setOpen(false);
  };

  const defaultPriceTextClass =
    variant === "dusk"
      ? "font-display tabular-meta text-[12.5px] font-bold text-[#F1F5F2]"
      : variant === "detail"
        ? "font-display tabular-meta text-[18px] font-bold text-[#15201B]"
        : variant === "compact"
          ? "tabular-meta text-[11.5px] font-semibold text-[#15201B]"
          : "font-display tabular-meta text-[15px] font-bold text-[#15201B]";

  const triggerClass =
    variant === "dusk"
      ? "border-white/25 bg-white/12 text-[#F1F5F2] hover:border-[#88BFA1]/60 hover:bg-white/20"
      : "border-white/85 bg-white/75 text-[#3A4A42] hover:border-[#2D634E]/45 hover:text-[#2D634E]";

  const portalMenu =
    open && canSwitch && menuPos && typeof document !== "undefined"
      ? createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label="Package currency options"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            style={{
              position: "fixed",
              left: `${menuPos.left}px`,
              top: `${menuPos.top}px`,
              transform: menuPos.openUp ? "translateY(-100%)" : undefined,
              zIndex: 9999,
            }}
            className={`w-[176px] rounded-2xl border p-1.5 shadow-[0_20px_48px_-12px_rgba(21, 32, 27,0.34)] backdrop-blur-xl ${
              variant === "dusk"
                ? "border-white/20 bg-[#241617]/96 text-[#F1F5F2]"
                : "border-white/85 bg-[#ECF0EB]/98 text-[#15201B]"
            }`}
          >
            {currencyConfig.enabledCurrencies.map((code) => {
              const meta = getCurrencyMeta(code);
              const isSelected = resolved.currency === code;
              const preview = resolvePrice(trip, code, multiplier);
              return (
                <button
                  key={code}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleSelect(code);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-[11.5px] transition-colors cursor-pointer ${
                    isSelected
                      ? variant === "dusk"
                        ? "bg-[#88BFA1]/20 font-semibold text-[#88BFA1]"
                        : "bg-[#2D634E]/12 font-semibold text-[#2D634E]"
                      : variant === "dusk"
                        ? "text-[#F1F5F2]/85 hover:bg-white/10"
                        : "text-[#3A4A42] hover:bg-white/85 hover:text-[#15201B]"
                  }`}
                >
                  <span className="flex items-center gap-1.5 shrink-0">
                    <CountryFlag
                      countryCode={meta.countryCode}
                      className="h-3 w-4.5"
                    />
                    <span className="font-semibold">{code}</span>
                  </span>
                  <span className="flex items-center gap-1 tabular-meta">
                    <span className="opacity-85">{preview.formatted}</span>
                    {isSelected && <Check className="h-3 w-3 shrink-0" />}
                  </span>
                </button>
              );
            })}
          </div>,
          document.body
        )
      : null;

  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <span className={priceClassName || defaultPriceTextClass}>
        {prefix}
        {resolved.formatted}
      </span>

      {canSwitch && (
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={`Change package currency (${resolved.currency})`}
          data-package-currency-trigger
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setOpen((v) => !v);
          }}
          className={`inline-flex items-center gap-0.5 rounded-full border px-1.5 py-0.5 text-[10px] font-semibold tracking-[0.04em] transition-colors cursor-pointer whitespace-nowrap ${triggerClass}`}
        >
          <span>{resolved.currency}</span>
          <ChevronDown
            className={`h-2.5 w-2.5 shrink-0 opacity-75 transition-transform duration-150 ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>
      )}

      {portalMenu}
    </span>
  );
}
