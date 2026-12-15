import React from "react";

export type FlagCountryCode =
  | "GB"
  | "US"
  | "NP"
  | "FR"
  | "DE"
  | "ES"
  | "IT"
  | "JP"
  | "CN"
  | "KR"
  | "PT"
  | "IN"
  | "NL"
  | "EU"
  | "AU"
  | "CA"
  | "CH"
  | "SG"
  | "NZ";

interface CountryFlagProps {
  countryCode: string;
  className?: string;
  title?: string;
}

/**
 * Crisp inline vector SVG flags (24x16 aspect ratio).
 * Renders reliably across Windows, macOS, Linux, and mobile browsers without emoji boxes.
 */
export function CountryFlag({
  countryCode,
  className = "h-3.5 w-5",
  title,
}: CountryFlagProps) {
  const code = (countryCode || "GB").toUpperCase();
  const baseClass = `inline-block shrink-0 rounded-[2px] ring-1 ring-black/10 overflow-hidden ${className}`;

  const renderGraphic = () => {
    switch (code) {
      case "GB":
        return (
          <>
            <rect width="24" height="16" fill="#012169" />
            <path d="M0 0 L24 16 M24 0 L0 16" stroke="#FFFFFF" strokeWidth="3.2" />
            <path d="M0 0 L24 16 M24 0 L0 16" stroke="#C8102E" strokeWidth="1.6" />
            <path d="M12 0 V16 M0 8 H24" stroke="#FFFFFF" strokeWidth="5" />
            <path d="M12 0 V16 M0 8 H24" stroke="#C8102E" strokeWidth="3" />
          </>
        );

      case "US":
        return (
          <>
            <rect width="24" height="16" fill="#FFFFFF" />
            {[0, 2.46, 4.92, 7.38, 9.84, 12.3, 14.76].map((y, idx) => (
              <rect key={idx} x="0" y={y} width="24" height="1.24" fill="#B22234" />
            ))}
            <rect width="10.2" height="8.6" fill="#3C3B6E" />
            {[1.7, 4.2, 6.7, 9.0].map((x) =>
              [1.7, 4.3, 6.9].map((y) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r="0.52" fill="#FFFFFF" />
              ))
            )}
          </>
        );

      case "NP":
        return (
          <>
            <rect width="24" height="16" fill="#F8FAFC" />
            <path
              d="M4.5 1.2 L19.5 8.2 L10.2 8.2 L19.8 14.8 L4.5 14.8 Z"
              fill="#DC143C"
              stroke="#003893"
              strokeWidth="1.15"
              strokeLinejoin="miter"
            />
            {/* Crescent moon */}
            <circle cx="8.6" cy="5.9" r="1.45" fill="#FFFFFF" />
            <circle cx="8.6" cy="5.35" r="1.25" fill="#DC143C" />
            <circle cx="8.6" cy="6.2" r="0.55" fill="#FFFFFF" />
            {/* 8-point stylized sun */}
            <circle cx="8.9" cy="11.8" r="1.45" fill="#FFFFFF" />
            <circle cx="8.9" cy="11.8" r="2.0" fill="none" stroke="#FFFFFF" strokeWidth="0.55" strokeDasharray="0.9 0.7" />
          </>
        );

      case "FR":
        return (
          <>
            <rect x="0" width="8" height="16" fill="#002395" />
            <rect x="8" width="8" height="16" fill="#FFFFFF" />
            <rect x="16" width="8" height="16" fill="#ED2939" />
          </>
        );

      case "DE":
        return (
          <>
            <rect y="0" width="24" height="5.34" fill="#111111" />
            <rect y="5.33" width="24" height="5.34" fill="#DD0000" />
            <rect y="10.66" width="24" height="5.34" fill="#FFCE00" />
          </>
        );

      case "ES":
        return (
          <>
            <rect y="0" width="24" height="4" fill="#AA151B" />
            <rect y="4" width="24" height="8" fill="#F1BF00" />
            <rect y="12" width="24" height="4" fill="#AA151B" />
            <rect x="5.5" y="6.2" width="3" height="3.6" rx="0.6" fill="#AA151B" />
            <rect x="6.2" y="6.8" width="1.6" height="2.2" fill="#F1BF00" />
          </>
        );

      case "IT":
        return (
          <>
            <rect x="0" width="8" height="16" fill="#009246" />
            <rect x="8" width="8" height="16" fill="#FFFFFF" />
            <rect x="16" width="8" height="16" fill="#CE2B37" />
          </>
        );

      case "JP":
        return (
          <>
            <rect width="24" height="16" fill="#FFFFFF" />
            <circle cx="12" cy="8" r="4.5" fill="#BC002D" />
          </>
        );

      case "CN":
        return (
          <>
            <rect width="24" height="16" fill="#DE2910" />
            <polygon
              points="4.8,2.2 5.35,3.9 7.1,3.9 5.68,4.9 6.22,6.6 4.8,5.55 3.38,6.6 3.92,4.9 2.5,3.9 4.25,3.9"
              fill="#FFDE00"
            />
            <circle cx="8.8" cy="2.3" r="0.6" fill="#FFDE00" />
            <circle cx="10.1" cy="3.8" r="0.6" fill="#FFDE00" />
            <circle cx="10.1" cy="5.8" r="0.6" fill="#FFDE00" />
            <circle cx="8.8" cy="7.3" r="0.6" fill="#FFDE00" />
          </>
        );

      case "KR":
        return (
          <>
            <rect width="24" height="16" fill="#FFFFFF" />
            {/* Taegeuk */}
            <path d="M8.5 8 A3.5 3.5 0 0 1 15.5 8 A1.75 1.75 0 0 1 12 8 A1.75 1.75 0 0 0 8.5 8 Z" fill="#CD2E3A" />
            <path d="M15.5 8 A3.5 3.5 0 0 1 8.5 8 A1.75 1.75 0 0 1 12 8 A1.75 1.75 0 0 0 15.5 8 Z" fill="#0047A0" />
            {/* Stylized trigrams */}
            <g stroke="#111111" strokeWidth="0.9">
              <line x1="3.4" y1="4.6" x2="6.2" y2="2.4" />
              <line x1="4.2" y1="5.6" x2="7.0" y2="3.4" />
              <line x1="17.8" y1="2.4" x2="20.6" y2="4.6" />
              <line x1="17.0" y1="3.4" x2="19.8" y2="5.6" />
              <line x1="3.4" y1="11.4" x2="6.2" y2="13.6" />
              <line x1="4.2" y1="10.4" x2="7.0" y2="12.6" />
              <line x1="17.8" y1="13.6" x2="20.6" y2="11.4" />
              <line x1="17.0" y1="12.6" x2="19.8" y2="10.4" />
            </g>
          </>
        );

      case "PT":
        return (
          <>
            <rect x="0" width="9.6" height="16" fill="#006600" />
            <rect x="9.6" width="14.4" height="16" fill="#FF0000" />
            <circle cx="9.6" cy="8" r="3.1" fill="#FFCC00" />
            <rect x="8.2" y="6.5" width="2.8" height="3.1" rx="0.8" fill="#FFFFFF" stroke="#D90000" strokeWidth="0.6" />
          </>
        );

      case "IN":
        return (
          <>
            <rect y="0" width="24" height="5.34" fill="#FF9933" />
            <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
            <rect y="10.66" width="24" height="5.34" fill="#138808" />
            <circle cx="12" cy="8" r="2.0" fill="none" stroke="#000080" strokeWidth="0.7" />
            <circle cx="12" cy="8" r="0.55" fill="#000080" />
          </>
        );

      case "NL":
        return (
          <>
            <rect y="0" width="24" height="5.34" fill="#AE1C28" />
            <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
            <rect y="10.66" width="24" height="5.34" fill="#21468B" />
          </>
        );

      case "EU":
        return (
          <>
            <rect width="24" height="16" fill="#003399" />
            {Array.from({ length: 12 }).map((_, idx) => {
              const angle = (idx * 30 * Math.PI) / 180;
              const cx = 12 + Math.cos(angle) * 4.7;
              const cy = 8 + Math.sin(angle) * 4.7;
              return <circle key={idx} cx={cx} cy={cy} r="0.65" fill="#FFCC00" />;
            })}
          </>
        );

      case "AU":
        return (
          <>
            <rect width="24" height="16" fill="#00008B" />
            {/* Mini Union Jack */}
            <rect width="11" height="8" fill="#012169" />
            <path d="M0 0 L11 8 M11 0 L0 8" stroke="#FFFFFF" strokeWidth="1.6" />
            <path d="M0 0 L11 8 M11 0 L0 8" stroke="#C8102E" strokeWidth="0.8" />
            <path d="M5.5 0 V8 M0 4 H11" stroke="#FFFFFF" strokeWidth="2.4" />
            <path d="M5.5 0 V8 M0 4 H11" stroke="#C8102E" strokeWidth="1.3" />
            {/* Commonwealth & Southern Cross stars */}
            <circle cx="5.5" cy="12" r="1.4" fill="#FFFFFF" />
            <circle cx="17.5" cy="3.5" r="0.85" fill="#FFFFFF" />
            <circle cx="15.2" cy="7.2" r="0.85" fill="#FFFFFF" />
            <circle cx="20.2" cy="6.6" r="0.85" fill="#FFFFFF" />
            <circle cx="17.5" cy="12.5" r="0.95" fill="#FFFFFF" />
            <circle cx="19.1" cy="9.4" r="0.55" fill="#FFFFFF" />
          </>
        );

      case "CA":
        return (
          <>
            <rect x="0" width="6" height="16" fill="#FF0000" />
            <rect x="6" width="12" height="16" fill="#FFFFFF" />
            <rect x="18" width="6" height="16" fill="#FF0000" />
            <path
              d="M12 3.2 L13.1 6.1 L15.2 5.4 L14.4 7.7 L16.2 8.7 L14.1 9.8 L14.5 11.1 L12.5 10.6 L12.5 13 L11.5 13 L11.5 10.6 L9.5 11.1 L9.9 9.8 L7.8 8.7 L9.6 7.7 L8.8 5.4 L10.9 6.1 Z"
              fill="#FF0000"
            />
          </>
        );

      case "CH":
        return (
          <>
            <rect width="24" height="16" fill="#D52B1E" />
            <rect x="10.2" y="3.2" width="3.6" height="9.6" fill="#FFFFFF" />
            <rect x="7.2" y="6.2" width="9.6" height="3.6" fill="#FFFFFF" />
          </>
        );

      case "SG":
        return (
          <>
            <rect y="0" width="24" height="8" fill="#EF3340" />
            <rect y="8" width="24" height="8" fill="#FFFFFF" />
            <circle cx="5.2" cy="4" r="2.5" fill="#FFFFFF" />
            <circle cx="6.1" cy="4" r="2.1" fill="#EF3340" />
            <circle cx="8.2" cy="2.6" r="0.48" fill="#FFFFFF" />
            <circle cx="9.6" cy="3.6" r="0.48" fill="#FFFFFF" />
            <circle cx="9.1" cy="5.2" r="0.48" fill="#FFFFFF" />
            <circle cx="7.4" cy="5.2" r="0.48" fill="#FFFFFF" />
            <circle cx="6.9" cy="3.6" r="0.48" fill="#FFFFFF" />
          </>
        );

      case "NZ":
        return (
          <>
            <rect width="24" height="16" fill="#012169" />
            <rect width="11" height="8" fill="#012169" />
            <path d="M0 0 L11 8 M11 0 L0 8" stroke="#FFFFFF" strokeWidth="1.6" />
            <path d="M0 0 L11 8 M11 0 L0 8" stroke="#C8102E" strokeWidth="0.8" />
            <path d="M5.5 0 V8 M0 4 H11" stroke="#FFFFFF" strokeWidth="2.4" />
            <path d="M5.5 0 V8 M0 4 H11" stroke="#C8102E" strokeWidth="1.3" />
            {[
              [17.8, 3.2],
              [15.4, 7.2],
              [20.4, 6.4],
              [17.8, 12.6],
            ].map(([cx, cy], idx) => (
              <circle
                key={idx}
                cx={cx}
                cy={cy}
                r="1.05"
                fill="#CC142B"
                stroke="#FFFFFF"
                strokeWidth="0.45"
              />
            ))}
          </>
        );

      default:
        return (
          <>
            <rect width="24" height="16" fill="#E2E8F0" />
            <circle cx="12" cy="8" r="4.5" fill="none" stroke="#475569" strokeWidth="1.2" />
            <path d="M7.5 8 H16.5 M12 3.5 V12.5" stroke="#475569" strokeWidth="1" />
          </>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 24 16"
      className={baseClass}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      {renderGraphic()}
    </svg>
  );
}

export default CountryFlag;
