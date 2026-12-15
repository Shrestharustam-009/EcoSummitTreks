"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const MILESTONES = [
  { progress: 0, shortLabel: "1,400M", label: "1,400M" },
  { progress: 0.25, shortLabel: "3,440M", label: "3,440M · Base Camp" },
  { progress: 0.5, shortLabel: "5,364M", label: "5,364M" },
  { progress: 0.75, shortLabel: "6,189M", label: "6,189M · Island Peak" },
  { progress: 1, shortLabel: "8,848M", label: "8,848M · Summit" },
] as const;

const MICRO_TICKS = Array.from({ length: 21 }, (_, i) => i * 5);

export default function AltitudeMeter() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const [onDuskBand, setOnDuskBand] = useState(false);

  useGSAP(
    () => {
      const updateContext = (progress: number) => {
        const p = Math.max(0, Math.min(1, progress));
        if (dotRef.current) {
          dotRef.current.style.top = `${(p * 100).toFixed(2)}%`;
        }

        let closest = 0;
        let bestDist = Infinity;
        for (let i = 0; i < MILESTONES.length; i += 1) {
          const d = Math.abs(MILESTONES[i].progress - p);
          if (d < bestDist) {
            bestDist = d;
            closest = i;
          }
        }
        setActiveIndex((prev) => (prev === closest ? prev : closest));

        const aboutEl = document.getElementById("about");
        if (aboutEl) {
          const rect = aboutEl.getBoundingClientRect();
          const shouldShow = rect.top <= window.innerHeight * 0.72;
          setVisible((prev) => (prev === shouldShow ? prev : shouldShow));
        } else {
          const shouldShow = window.scrollY > window.innerHeight * 1.1;
          setVisible((prev) => (prev === shouldShow ? prev : shouldShow));
        }

        const midY = window.innerHeight * 0.5;
        const duskBands = document.querySelectorAll<HTMLElement>(
          '[data-theme-band="dusk"]'
        );
        let inDusk = false;
        duskBands.forEach((band) => {
          const r = band.getBoundingClientRect();
          if (r.top <= midY && r.bottom >= midY) {
            inDusk = true;
          }
        });
        setOnDuskBand((prev) => (prev === inDusk ? prev : inDusk));
      };

      const st = ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => updateContext(self.progress),
      });

      updateContext(st.progress);

      return () => {
        st.kill();
      };
    },
    { scope: rootRef }
  );

  return (
    <aside
      ref={rootRef}
      data-altitude-meter
      data-visible={visible ? "true" : "false"}
      data-contrast={onDuskBand ? "dusk" : "light"}
      aria-hidden="true"
      className={`fixed right-4 top-1/2 -translate-y-1/2 z-40 hidden xl:flex flex-col items-end pointer-events-none select-none transition-opacity duration-500 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div className="relative flex items-center">
        <div className="relative h-56 w-11 min-[1560px]:w-36 mr-2 min-[1560px]:mr-2.5">
          {MILESTONES.map((m, idx) => {
            const isActive = idx === activeIndex;
            const colorClass = onDuskBand
              ? isActive
                ? "text-[#88BFA1]"
                : "text-[#B5C4BC]/65"
              : isActive
                ? "text-[#2D634E]"
                : "text-[#62746A]";

            return (
              <div
                key={m.label}
                style={{ top: `${m.progress * 100}%` }}
                className={`absolute right-0 -translate-y-1/2 font-sans tabular-meta text-[9px] min-[1560px]:text-[10px] font-semibold tracking-[0.06em] uppercase whitespace-nowrap transition-colors duration-300 ${colorClass}`}
              >
                <span className="min-[1560px]:hidden">{m.shortLabel}</span>
                <span className="hidden min-[1560px]:inline">{m.label}</span>
              </div>
            );
          })}
        </div>

        <div
          className={`relative h-56 w-px transition-colors duration-300 ${
            onDuskBand ? "bg-white/20" : "bg-[#15201B]/18"
          }`}
        >
          {MICRO_TICKS.map((pct) => {
            const isMajor = pct % 25 === 0;
            if (isMajor) return null;
            return (
              <span
                key={`micro-${pct}`}
                style={{ top: `${pct}%` }}
                className={`absolute right-0 h-px w-1 -translate-y-1/2 transition-colors duration-300 ${
                  onDuskBand ? "bg-white/22" : "bg-[#15201B]/20"
                }`}
              />
            );
          })}

          {MILESTONES.map((m, idx) => (
            <span
              key={m.label}
              style={{ top: `${m.progress * 100}%` }}
              className={`absolute right-0 h-px -translate-y-1/2 transition-all duration-300 ${
                idx === activeIndex
                  ? onDuskBand
                    ? "w-2.5 bg-[#88BFA1]"
                    : "w-2.5 bg-[#2D634E]"
                  : onDuskBand
                    ? "w-1.5 bg-white/32"
                    : "w-1.5 bg-[#15201B]/28"
              }`}
            />
          ))}

          <div
            ref={dotRef}
            style={{ top: "0%" }}
            className={`absolute left-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-300 ${
              onDuskBand
                ? "bg-[#88BFA1] shadow-[0_0_12px_rgba(136, 191, 161,0.9)]"
                : "bg-[#2D634E] shadow-[0_0_10px_rgba(45, 99, 78,0.75)]"
            }`}
          />
        </div>
      </div>
    </aside>
  );
}
