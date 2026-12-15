"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

export interface SlidingGlassTabItem {
  id: string;
  label: string;
  count?: number;
  icon?: ReactNode;
}

export default function SlidingGlassTabs({
  items,
  activeId,
  onChange,
  ariaLabel,
  className = "",
  variant = "sunset",
}: {
  items: SlidingGlassTabItem[];
  activeId: string;
  onChange: (id: string) => void;
  ariaLabel: string;
  className?: string;
  variant?: "sunset" | "dusk";
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [bubble, setBubble] = useState<{
    left: number;
    width: number;
    opacity: number;
  }>({ left: 0, width: 0, opacity: 0 });

  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const targetId = hoveredId ?? activeId;

  const syncBubble = useCallback(() => {
    const btn = tabRefs.current[targetId];
    if (!btn) {
      setBubble((prev) => ({ ...prev, opacity: 0 }));
      return;
    }
    setBubble({
      left: btn.offsetLeft,
      width: btn.offsetWidth,
      opacity: 1,
    });
  }, [targetId]);

  useEffect(() => {
    syncBubble();
    const raf = requestAnimationFrame(syncBubble);
    window.addEventListener("resize", syncBubble);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", syncBubble);
    };
  }, [syncBubble, items.length]);

  const isDusk = variant === "dusk";

  return (
    <div className={`max-w-full overflow-x-auto no-scrollbar ${className}`}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        onMouseLeave={() => setHoveredId(null)}
        className={`relative inline-flex items-center gap-0.5 rounded-full p-1 ${
          isDusk ? "glass-dusk" : "glass-sunset"
        }`}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-1 bottom-1 rounded-full backdrop-blur-md transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isDusk
              ? "bg-white/16 border border-white/28 shadow-[inset_0_1px_1px_rgba(255,255,255,0.28),0_4px_14px_rgba(0,0,0,0.22)]"
              : "bg-white/70 border border-white/85 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_4px_14px_rgba(21, 32, 27,0.08)]"
          }`}
          style={{
            left: `${bubble.left}px`,
            width: `${bubble.width}px`,
            opacity: bubble.opacity,
          }}
        />

        {items.map((item) => {
          const isSelected = activeId === item.id;
          const isHighlighted = targetId === item.id;

          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[item.id] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onChange(item.id)}
              onMouseEnter={() => setHoveredId(item.id)}
              className={`relative z-10 inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors cursor-pointer ${
                isDusk
                  ? isHighlighted
                    ? "text-[#F1F5F2]"
                    : "text-[#B5C4BC] hover:text-[#F1F5F2]"
                  : isHighlighted
                    ? "text-[#15201B]"
                    : "text-[#3A4A42] hover:text-[#15201B]"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
              {typeof item.count === "number" && (
                <span
                  className={`tabular-meta inline-flex items-center justify-center rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold ${
                    isDusk
                      ? "bg-[#88BFA1]/20 text-[#88BFA1]"
                      : isSelected
                        ? "bg-[#2D634E] text-[#F7FAF7]"
                        : "bg-[#2D634E]/12 text-[#2D634E]"
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
