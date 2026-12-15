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
        ? "border-[#2D634E] bg-[#2D634E] text-[#F7FAF7] shadow-sm"
        : "border-white/30 bg-[#15201B]/52 text-[#F7FAF7] hover:bg-[#15201B]/78 backdrop-blur-md"
      : variant === "dusk"
        ? active
          ? "border-[#88BFA1] bg-[#2D634E] text-[#F7FAF7]"
          : "glass-dusk text-[#F1F5F2] hover:border-[#88BFA1]/60 hover:bg-white/15"
        : active
          ? "border-[#2D634E] bg-[#2D634E] text-[#F7FAF7]"
          : "border-white/85 bg-white/65 text-[#3A4A42] hover:border-[#2D634E]/45 hover:text-[#2D634E] backdrop-blur-md";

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
