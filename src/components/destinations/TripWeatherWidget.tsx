"use client";

import {
  ChevronLeft,
  ChevronRight,
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Droplets,
  Sun,
  Wind,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface WeatherDailyItem {
  date: string;
  maxTemp: number;
  minTemp: number;
  precipMm: number;
  weatherCode: number;
}

interface WeatherState {
  resolvedLocation: string | null;
  updatedLabel: string;
  current: {
    temp: number;
    humidity: number;
    windKmh: number;
    weatherCode: number;
    time: string;
  };
  daily: WeatherDailyItem[];
}

function WeatherConditionIcon({
  code,
  className = "h-6 w-6",
}: {
  code: number;
  className?: string;
}) {
  if (code === 0) {
    return <Sun className={`${className} text-[#D97A3E]`} />;
  }
  if (code <= 2) {
    return <CloudSun className={`${className} text-[#2D634E]`} />;
  }
  if (code === 3) {
    return <Cloud className={`${className} text-[#62746A]`} />;
  }
  if (code === 45 || code === 48) {
    return <CloudFog className={`${className} text-[#62746A]`} />;
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return <CloudSnow className={`${className} text-[#2D634E]`} />;
  }
  if (code >= 95) {
    return <CloudLightning className={`${className} text-[#2D634E]`} />;
  }
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return <CloudRain className={`${className} text-[#2D634E]`} />;
  }
  return <CloudSun className={`${className} text-[#2D634E]`} />;
}

function formatDayLabel(dateIso: string, index: number): string {
  if (index === 0) return "Today";
  if (index === 1) return "Tomorrow";
  const [y, m, d] = dateIso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  return dt.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
}

function formatUpdatedAgo(fetchedAtIso: string | undefined): string {
  if (!fetchedAtIso) return "Updated recently";
  const ts = Date.parse(fetchedAtIso);
  if (Number.isNaN(ts)) return "Updated recently";
  const diffMin = Math.max(0, Math.floor((Date.now() - ts) / 60000));
  if (diffMin < 1) return "Updated just now";
  if (diffMin === 1) return "Updated 1 min ago";
  if (diffMin < 60) return `Updated ${diffMin} min ago`;
  const hrs = Math.round(diffMin / 60);
  return hrs === 1 ? "Updated 1 hr ago" : `Updated ${hrs} hrs ago`;
}

export function TripWeatherWidget({
  locationLabel,
  maxAltitude,
  lat,
  lon,
  query,
  country,
}: {
  locationLabel: string;
  maxAltitude: number;
  lat: number | null;
  lon: number | null;
  query: string;
  country: string;
}) {
  const [weather, setWeather] = useState<WeatherState | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (lat !== null && lon !== null) {
      params.set("lat", String(lat));
      params.set("lon", String(lon));
    } else {
      params.set("q", query || locationLabel);
      if (country) params.set("country", country);
    }
    if (maxAltitude > 0) {
      params.set("elevation", String(maxAltitude));
    }

    fetch(`/api/weather?${params.toString()}`, {
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("Weather unavailable");
        const json = (await res.json()) as {
          ok: boolean;
          resolvedLocation?: string | null;
          fetchedAt?: string;
          current?: WeatherState["current"];
          daily?: WeatherState["daily"];
        };
        if (!json.ok || !json.current || !json.daily) {
          throw new Error("Invalid payload");
        }
        setWeather({
          resolvedLocation: json.resolvedLocation ?? null,
          updatedLabel: formatUpdatedAgo(json.fetchedAt),
          current: json.current,
          daily: json.daily,
        });
        setStatus("ready");
      })
      .catch((err) => {
        if (err instanceof Error && err.name === "AbortError") return;
        setStatus("error");
      });
    return () => controller.abort();
  }, [lat, lon, query, country, locationLabel, maxAltitude]);

  if (status === "error") {
    return null;
  }

  if (status === "loading" || !weather) {
    return (
      <div className="border-t border-[#15201B]/10 mt-5 pt-5">
        <div className="animate-pulse flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-white/60 border border-white/80" />
            <div className="space-y-2">
              <div className="h-3 w-40 rounded bg-[#15201B]/10" />
              <div className="h-5 w-16 rounded bg-[#15201B]/10" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 w-full md:w-64">
            <div className="h-20 rounded-xl bg-white/45" />
            <div className="h-20 rounded-xl bg-white/45" />
            <div className="h-20 rounded-xl bg-white/45" />
          </div>
        </div>
      </div>
    );
  }

  const scrollDays = (delta: number) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: delta, behavior: "smooth" });
  };

  return (
    <div className="border-t border-[#15201B]/10 mt-5 pt-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        {/* Left: Current Live Conditions */}
        <div className="flex-1 min-w-0 space-y-2.5">
          <div className="flex items-start gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/65 border border-white/85 shadow-2xs">
              <WeatherConditionIcon
                code={weather.current.weatherCode}
                className="h-5 w-5"
              />
            </div>
            <div className="min-w-0">
              <p className="text-[13px] text-[#62746A] leading-snug">
                Live mountain weather near{" "}
                <strong className="font-semibold text-[#15201B]">
                  {locationLabel}
                </strong>
                {maxAltitude > 0 && (
                  <span className="tabular-meta text-[#62746A]">
                    {" "}
                    ({maxAltitude.toLocaleString("en-US")} m)
                  </span>
                )}
              </p>
              <div className="mt-1 flex items-baseline gap-2.5">
                <span className="font-display tabular-meta text-[22.5px] font-bold text-[#15201B] leading-none">
                  {weather.current.temp}°C
                </span>
                <span className="text-[12px] text-[#62746A]">
                  {weather.updatedLabel}
                </span>
              </div>
            </div>
          </div>

          <div className="tabular-meta flex flex-wrap items-center gap-4 text-[12.5px] text-[#3A4A42]">
            <span className="inline-flex items-center gap-1.5">
              <Droplets className="h-3.5 w-3.5 text-[#2D634E]" />
              {weather.current.humidity}% humidity
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Wind className="h-3.5 w-3.5 text-[#2D634E]" />
              {weather.current.windKmh} km/h wind
            </span>
          </div>

          <p className="text-[12px] text-[#62746A]">
            High-altitude conditions shift quickly. Always follow your lead
            guide&apos;s daily weather briefing.
          </p>
        </div>

        {/* Right: 7-Day Forecast Strip */}
        <div className="w-full lg:w-[370px] shrink-0 space-y-2.5">
          <div
            ref={scrollRef}
            className="flex items-stretch gap-2 overflow-x-auto pb-1 no-scrollbar"
          >
            {weather.daily.map((d, idx) => (
              <div
                key={d.date}
                className="min-w-[80px] shrink-0 rounded-xl border border-white/80 bg-white/55 px-2.5 py-2.5 text-center flex flex-col items-center justify-between gap-1.5 backdrop-blur-md"
              >
                <span className="text-[11.5px] font-semibold text-[#3A4A42]">
                  {formatDayLabel(d.date, idx)}
                </span>
                <WeatherConditionIcon
                  code={d.weatherCode}
                  className="h-4 w-4"
                />
                <div className="space-y-0.5 tabular-meta">
                  <p className="text-[12px] font-bold text-[#15201B]">
                    {d.maxTemp}°{" "}
                    <span className="font-normal text-[#62746A]">
                      {d.minTemp}°
                    </span>
                  </p>
                  <p className="inline-flex items-center justify-center gap-1 text-[10.5px] text-[#62746A]">
                    <Droplets className="h-2.5 w-2.5 text-[#2D634E]" />
                    {d.precipMm} mm
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3 pt-0.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollDays(-180)}
                aria-label="Scroll earlier days"
                className="grid h-7 w-7 place-items-center rounded-full border border-white/80 bg-white/60 text-[#3A4A42] hover:border-[#2D634E]/45 hover:text-[#2D634E] cursor-pointer transition-colors"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollDays(180)}
                aria-label="Scroll later days"
                className="grid h-7 w-7 place-items-center rounded-full border border-white/80 bg-white/60 text-[#3A4A42] hover:border-[#2D634E]/45 hover:text-[#2D634E] cursor-pointer transition-colors"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11.5px] font-medium text-[#62746A] hover:text-[#2D634E] transition-colors"
            >
              Forecast via Open-Meteo
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
