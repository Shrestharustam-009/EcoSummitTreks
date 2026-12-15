"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { CountryFlag } from "@/components/icons/CountryFlag";
import { useStorefrontPreferences } from "@/components/redesign/StorefrontPreferencesProvider";
import { getLanguageMeta } from "@/lib/localization";

export default function LanguageSwitcher({
  variant = "light",
  align = "right",
  className = "",
}: {
  variant?: "light" | "transparent" | "compact";
  align?: "left" | "right";
  className?: string;
}) {
  const { localizationConfig, language, setLanguage } =
    useStorefrontPreferences();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  if (localizationConfig.enabledLanguages.length <= 1) {
    return null;
  }

  const activeOption = getLanguageMeta(language);

  const triggerClass =
    variant === "transparent"
      ? "border-white/30 bg-[#111C18]/35 text-[#F1F5F2] hover:bg-[#111C18]/55 backdrop-blur-md"
      : "border-white/80 bg-white/65 text-[#15201B] hover:border-[#2D634E]/45 hover:text-[#2D634E] backdrop-blur-md";

  const sizeClass =
    variant === "compact"
      ? "px-2.5 py-1.5 text-[11.5px] gap-1.5"
      : "px-3 py-1.5 text-[11.5px] gap-1.5";

  return (
    <div ref={rootRef} className={`relative inline-flex ${className}`}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Select language"
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex items-center rounded-full border font-semibold transition-colors cursor-pointer whitespace-nowrap ${sizeClass} ${triggerClass}`}
      >
        <CountryFlag
          countryCode={activeOption.countryCode}
          className="h-3 w-4.5"
          title={activeOption.label}
        />
        <span>{activeOption.short}</span>
        <ChevronDown
          className={`h-3 w-3 shrink-0 opacity-75 transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Language options"
          className={`absolute top-full z-[70] mt-2 min-w-[186px] rounded-2xl border border-white/85 bg-[#ECF0EB]/96 backdrop-blur-xl p-1.5 shadow-xl text-[#15201B] ${
            align === "left" ? "left-0" : "right-0"
          }`}
        >
          {localizationConfig.enabledLanguages.map((code) => {
            const option = getLanguageMeta(code);
            const isSelected = language === code;
            return (
              <button
                key={code}
                type="button"
                role="menuitemradio"
                aria-checked={isSelected}
                onClick={() => {
                  setOpen(false);
                  setLanguage(code);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-[#2D634E]/12 font-semibold text-[#2D634E]"
                    : "font-medium text-[#3A4A42] hover:bg-white/75 hover:text-[#15201B]"
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <CountryFlag
                    countryCode={option.countryCode}
                    className="h-3.5 w-5"
                  />
                  <span className="truncate">{option.nativeLabel}</span>
                </span>
                <span className="flex items-center gap-1.5 shrink-0">
                  {code === localizationConfig.defaultLanguage && (
                    <span className="text-[10px] font-normal text-[#62746A]">
                      Default
                    </span>
                  )}
                  {isSelected && (
                    <Check className="h-3.5 w-3.5 text-[#2D634E] shrink-0" />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
