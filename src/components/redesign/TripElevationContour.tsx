"use client";

import { useId } from "react";

const MULTI_CONTOUR_PROFILES = [
  {
    primary: "0,78 36,68 72,72 112,46 152,54 196,24 238,48 280,38 320,62",
    echoA: "0,86 36,77 72,81 112,57 152,65 196,37 238,59 280,50 320,72",
    echoB: "0,94 36,86 72,90 112,68 152,76 196,50 238,70 280,62 320,82",
    peak: { x: 196, y: 24 },
  },
  {
    primary: "0,80 46,64 88,56 132,26 176,50 222,38 268,62 320,72",
    echoA: "0,88 46,74 88,66 132,38 176,60 222,50 268,72 320,82",
    echoB: "0,96 46,84 88,76 132,50 176,70 222,62 268,82 320,92",
    peak: { x: 132, y: 26 },
  },
  {
    primary: "0,74 52,62 102,66 148,42 198,50 246,24 286,46 320,64",
    echoA: "0,84 52,72 102,76 148,54 198,62 246,38 286,58 320,74",
    echoB: "0,92 52,82 102,86 148,66 198,74 246,50 286,70 320,84",
    peak: { x: 246, y: 24 },
  },
] as const;

export default function TripElevationContour({
  seedIndex,
  className = "bottom-0 h-28",
  summitLabel,
}: {
  seedIndex: number;
  className?: string;
  summitLabel?: string;
}) {
  const rawId = useId();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const gradId = `ridge-grad-${safeId}`;
  const glowId = `ridge-glow-${safeId}`;

  const idx =
    ((seedIndex % MULTI_CONTOUR_PROFILES.length) +
      MULTI_CONTOUR_PROFILES.length) %
    MULTI_CONTOUR_PROFILES.length;
  const profile = MULTI_CONTOUR_PROFILES[idx];
  const areaPoints = `${profile.primary} 320,100 0,100`;

  const strokeColor = "#88BFA1";
  const peakLeftPct = Math.min(72, Math.max(28, (profile.peak.x / 320) * 100));

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 w-full ${className}`}
    >
      {/* Translucent frosted glass summit altitude pill appearing on card hover */}
      {summitLabel && (
        <div
          style={{ left: `${peakLeftPct.toFixed(1)}%` }}
          className="absolute top-0 z-20 -translate-x-1/2 -translate-y-1/2 opacity-0 scale-95 transition-all duration-400 delay-100 ease-out group-hover:opacity-100 group-hover:scale-100"
        >
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/45 bg-[#15201B]/58 px-2.5 py-1 font-sans text-[10px] font-semibold tracking-[0.02em] text-[#F7FAF7] backdrop-blur-md shadow-[0_6px_18px_rgba(0,0,0,0.28)] tabular-meta">
            <span className="h-1.5 w-1.5 rounded-full bg-[#88BFA1] shadow-[0_0_8px_#88BFA1]" />
            <span>{summitLabel}</span>
          </span>
        </div>
      )}

      <svg
        viewBox="0 0 320 100"
        preserveAspectRatio="none"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.3" />
            <stop offset="55%" stopColor={strokeColor} stopOpacity="0.09" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
          </linearGradient>
          <filter id={glowId} x="-15%" y="-35%" width="130%" height="170%">
            <feGaussianBlur stdDeviation="2.4" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <polygon
          points={areaPoints}
          fill={`url(#${gradId})`}
          className="opacity-30 transition-opacity duration-500 ease-out group-hover:opacity-100"
        />

        <polyline
          fill="none"
          stroke={strokeColor}
          strokeWidth="0.95"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={profile.echoB}
          className="opacity-[0.22] transition-opacity duration-500 group-hover:opacity-[0.38]"
        />
        <polyline
          fill="none"
          stroke={strokeColor}
          strokeWidth="1.05"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={profile.echoA}
          className="opacity-[0.3] transition-opacity duration-500 group-hover:opacity-[0.52]"
        />

        <polyline
          fill="none"
          stroke={strokeColor}
          strokeWidth="1.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={profile.primary}
          className="opacity-30 transition-opacity duration-500 group-hover:opacity-15"
        />

        {/* Glowing ember #88BFA1 ridge curve drawing smoothly on card hover */}
        <polyline
          fill="none"
          stroke={strokeColor}
          strokeWidth="1.85"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter={`url(#${glowId})`}
          points={profile.primary}
          className="[stroke-dasharray:460] [stroke-dashoffset:460] transition-[stroke-dashoffset] duration-700 ease-out group-hover:[stroke-dashoffset:0]"
        />

        {/* Glowing summit dot */}
        <circle
          cx={profile.peak.x}
          cy={profile.peak.y}
          r="7.5"
          fill={strokeColor}
          className="opacity-0 transition-opacity duration-500 delay-150 group-hover:opacity-35"
        />
        <circle
          cx={profile.peak.x}
          cy={profile.peak.y}
          r="3.2"
          fill="#F7FAF7"
          filter={`url(#${glowId})`}
          className="opacity-0 transition-opacity duration-500 delay-150 group-hover:opacity-100"
        />
      </svg>
    </div>
  );
}
