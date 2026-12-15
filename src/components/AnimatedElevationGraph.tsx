"use client";

import { useEffect, useId, useRef, useState } from "react";

interface AnimatedElevationGraphProps {
  svgPath: string;
  peakCoords?: { x: number; y: number };
  startLabel?: string;
  midLabel?: string;
  peakLabel?: string;
  className?: string;
  strokeColor?: string;
  fillColor?: string;
  peakStrokeColor?: string;
  labelClassName?: string;
  viewBox?: string;
  height?: string;
}

export default function AnimatedElevationGraph({
  svgPath,
  peakCoords,
  startLabel,
  midLabel,
  peakLabel,
  className = "",
  strokeColor = "#2D634E",
  fillColor = "rgba(232, 138, 96, 0.22)",
  peakStrokeColor = "#F7FAF7",
  labelClassName = "text-[#62746A]",
  viewBox = "0 0 300 40",
  height = "h-10",
}: AnimatedElevationGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);
  const rawId = useId();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const gradId = `ember-stroke-${safeId}`;
  const fillGradId = `ember-fill-${safeId}`;
  const glowId = `ember-glow-${safeId}`;

  useEffect(() => {
    if (revealed) return;
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [revealed]);

  const ridgePath = svgPath
    .replace(/\s*L\s*300[\s,]+40\s+L\s*0[\s,]+40\s*Z?\s*$/i, "")
    .trim();
  const areaPath = `${ridgePath} L 300 40 L 0 40 Z`;

  return (
    <div ref={containerRef} className={`w-full overflow-hidden ${className}`}>
      {(startLabel || midLabel || peakLabel) && (
        <div
          className={`tabular-meta flex justify-between text-[10.5px] font-medium mb-1 ${labelClassName}`}
        >
          <span>{startLabel}</span>
          {midLabel && <span>{midLabel}</span>}
          <span>{peakLabel}</span>
        </div>
      )}

      <div className={`relative w-full ${height}`}>
        <svg
          className={`w-full h-full overflow-visible transition-opacity duration-500 ${
            revealed ? "opacity-100" : "opacity-45"
          }`}
          viewBox={viewBox}
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={strokeColor} />
              <stop offset="100%" stopColor="#88BFA1" />
            </linearGradient>
            <linearGradient id={fillGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#88BFA1" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#88BFA1" stopOpacity="0" />
            </linearGradient>
            <filter id={glowId} x="-10%" y="-35%" width="120%" height="170%">
              <feGaussianBlur stdDeviation="1.8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <path
            d={areaPath}
            fill={fillColor === "rgba(232, 138, 96, 0.22)" ? `url(#${fillGradId})` : fillColor}
            className={`transition-opacity duration-700 ${
              revealed ? "opacity-100" : "opacity-0"
            }`}
          />

          <path
            d={ridgePath}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter={`url(#${glowId})`}
            vectorEffect="non-scaling-stroke"
            strokeDasharray="600"
            strokeDashoffset={revealed ? "0" : "600"}
            style={{
              transition: "stroke-dashoffset 1.2s cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          />
        </svg>

        {peakCoords && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-opacity duration-500 delay-300"
            style={{
              left: `${(peakCoords.x / 300) * 100}%`,
              top: `${(peakCoords.y / 40) * 100}%`,
              opacity: revealed ? 1 : 0,
            }}
          >
            <span className="block h-2.5 w-2.5 rounded-full bg-[#88BFA1]/35 flex items-center justify-center">
              <span
                className="block h-1.5 w-1.5 rounded-full bg-[#2D634E] ring-[1.5px]"
                style={{ ["--tw-ring-color" as string]: peakStrokeColor }}
              />
            </span>
          </span>
        )}
      </div>
    </div>
  );
}
