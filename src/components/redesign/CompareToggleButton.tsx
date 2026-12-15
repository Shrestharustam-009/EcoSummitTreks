"use client";

import { Check, Scale } from "lucide-react";
import { useStorefrontPreferences } from "./StorefrontPreferencesProvider";

interface CompareToggleButtonProps {
  slug: string;
  variant?: "card-overlay" | "dusk" | "pill";
  className?: string;
}

export default function CompareToggleButton({
  slug,
  variant = "card-overlay",
  className = "",
}: CompareToggleButtonProps) {
  const { isComparing, toggleCompare, compareSlugs, maxCompare, t } =
    useStorefrontPreferences();

  const active = isComparing(slug);
  const atLimit = !active && compareSlugs.length >= maxCompare;

  const baseStyle =
    variant === "card-overlay"
      ? active
        ? "border-[#A8432E] bg-[#A8432E] text-[#FFF8F2] shadow-sm"
        : "border-white/30 bg-[#211715]/52 text-[#FFF8F2] hover:bg-[#211715]/78 backdrop-blur-md"
      : variant === "dusk"
        ? active
          ? "border-[#E8A07A] bg-[#A8432E] text-[#FFF8F2]"
          : "glass-dusk text-[#F5EDE4] hover:border-[#E8A07A]/60 hover:bg-white/15"
        : active
          ? "border-[#A8432E] bg-[#A8432E] text-[#FFF8F2]"
          : "border-white/85 bg-white/65 text-[#4A3C37] hover:border-[#A8432E]/45 hover:text-[#A8432E] backdrop-blur-md";

  return (
    <button
      type="button"
      aria-pressed={active}
      disabled={atLimit}
      title={
        atLimit
          ? `Maximum ${maxCompare} packages in compare queue`
          : active
            ? "Remove from comparison"
            : "Add to comparison"
      }
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleCompare(slug);
      }}
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-all cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed whitespace-nowrap ${baseStyle} ${className}`}
    >
      {active ? (
        <Check className="h-3 w-3 shrink-0" />
      ) : (
        <Scale className="h-3 w-3 shrink-0 opacity-85" />
      )}
      <span>{active ? t("compare.added", "Comparing") : t("compare.add", "Compare")}</span>
    </button>
  );
}
