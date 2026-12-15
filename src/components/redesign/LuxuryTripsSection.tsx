"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import GlassCard from "@/components/storefront/GlassCard";
import { resolveMediaUrl } from "@/lib/media";
import type { LuxuryTripsConfigDTO } from "@/lib/types";
import TripElevationContour from "./TripElevationContour";
import CompareToggleButton from "./CompareToggleButton";
import TripPriceDisplay from "./TripPriceDisplay";
import {
  NepalSkylineFrieze,
  NepalSunriseArchesBackdrop,
} from "./NepalHeritageVectorBackdrop";
import {
  cleanEyebrow,
  getFallbackTripImage,
  type RedesignTripCardDTO,
} from "./types";

export default function LuxuryTripsSection({
  config,
  trips,
}: {
  config: LuxuryTripsConfigDTO;
  trips: RedesignTripCardDTO[];
}) {
  const railRef = useRef<HTMLDivElement | null>(null);
  const dragState = useRef<{
    isDown: boolean;
    startX: number;
    scrollLeft: number;
    moved: boolean;
  }>({ isDown: false, startX: 0, scrollLeft: 0, moved: false });

  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const showcaseTrips = useMemo(() => {
    const byId = new Map(trips.map((t) => [t.id, t]));
    if (config.tripIds.length > 0) {
      const picked = config.tripIds
        .map((id) => byId.get(id))
        .filter((t): t is RedesignTripCardDTO => Boolean(t));
      if (picked.length > 0) return picked;
    }

    if (config.categorySlug) {
      const inCat = trips.filter((t) =>
        t.categories.includes(config.categorySlug)
      );
      if (inCat.length > 0) return inCat;
    }

    const sorted = [...trips].sort((a, b) => {
      if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
      return b.price - a.price;
    });
    return sorted.slice(0, 8);
  }, [trips, config.tripIds, config.categorySlug]);

  const syncScrollControls = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    syncScrollControls();
    const raf = requestAnimationFrame(syncScrollControls);
    window.addEventListener("resize", syncScrollControls);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", syncScrollControls);
    };
  }, [syncScrollControls, showcaseTrips.length]);

  if (!config.enabled || showcaseTrips.length === 0) return null;

  function scrollRail(direction: -1 | 1) {
    const el = railRef.current;
    if (!el) return;
    const step = Math.max(320, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  }

  return (
    <section
      id="luxury-trips"
      className="relative z-[2] w-full overflow-hidden border-t border-[#211715]/8 bg-gradient-to-b from-[#EFE2D8] via-[#EBDDD1] to-[#F3EAE2] pt-14 md:pt-20 pb-0 text-[#211715]"
    >
      {/* Layered Warm Alpenglow Sunrise Arches & Soaring Birds */}
      <NepalSunriseArchesBackdrop />

      <div className="relative z-10 mx-auto max-w-[1160px] px-6 lg:px-10 space-y-7">
        {/* Section Header + Slider Controls */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.11em] text-[#A8432E]">
              {cleanEyebrow(config.eyebrow, "Signature Expeditions")}
            </p>
            <h2
              data-reveal-heading
              className="font-display text-[clamp(1.75rem,2.6vw,2.35rem)] font-bold leading-[1.12] tracking-[-0.028em] text-[#211715]"
            >
              {config.title || "Luxury Himalayan Journeys"}
            </h2>
            {config.subtitle && (
              <p className="text-[14.5px] md:text-[15px] leading-[1.68] text-[#4A3C37]">
                {config.subtitle}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto shrink-0">
            {config.ctaLabel && (
              <Link
                href={config.ctaHref || "/destinations"}
                className="glass-sunset inline-flex items-center gap-2 rounded-full px-4 py-2 text-[12px] font-semibold text-[#211715] hover:bg-white/85 hover:text-[#A8432E] transition-colors shrink-0"
              >
                <span>{config.ctaLabel.replace(/\s*→\s*$/, "")}</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#A8432E] shrink-0" />
              </Link>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollRail(-1)}
                disabled={!canPrev}
                aria-label="Previous luxury trips"
                className="glass-sunset flex h-9 w-9 items-center justify-center rounded-full text-[#211715] hover:bg-white/85 hover:text-[#A8432E] transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-default"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollRail(1)}
                disabled={!canNext}
                aria-label="Next luxury trips"
                className="glass-sunset flex h-9 w-9 items-center justify-center rounded-full text-[#211715] hover:bg-white/85 hover:text-[#A8432E] transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-default"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Dusk Liquid Glass Slider */}
        <div
          ref={railRef}
          onScroll={syncScrollControls}
          onPointerDown={(e) => {
            const el = railRef.current;
            if (!el || e.pointerType !== "mouse") return;
            dragState.current = {
              isDown: true,
              startX: e.pageX - el.offsetLeft,
              scrollLeft: el.scrollLeft,
              moved: false,
            };
          }}
          onPointerMove={(e) => {
            const el = railRef.current;
            if (!el || !dragState.current.isDown) return;
            const x = e.pageX - el.offsetLeft;
            const delta = x - dragState.current.startX;
            if (Math.abs(delta) > 6) {
              dragState.current.moved = true;
            }
            el.scrollLeft = dragState.current.scrollLeft - delta;
          }}
          onPointerUp={() => {
            dragState.current.isDown = false;
          }}
          onPointerLeave={() => {
            dragState.current.isDown = false;
          }}
          data-reveal-block
          data-luxury-slider-rail
          className="flex gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory py-1.5 cursor-grab active:cursor-grabbing"
        >
          {showcaseTrips.map((trip, idx) => {
            const imgSrc = resolveMediaUrl(
              trip.image,
              getFallbackTripImage(idx)
            );
            const summitText = `${trip.maxAltitude.toLocaleString("en-US")}m · ${trip.area || trip.name}`;

            return (
              <Link
                key={trip.id}
                href={`/destinations/${trip.slug}`}
                onClick={(e) => {
                  if (dragState.current.moved) {
                    e.preventDefault();
                    dragState.current.moved = false;
                  }
                }}
                className="group w-[84vw] sm:w-[348px] lg:w-[calc((100%-2.5rem)/3)] shrink-0 snap-start"
              >
                <GlassCard
                  variant="dusk"
                  className="flex h-full min-h-[370px] sm:min-h-[395px] flex-col justify-between rounded-2xl border border-white/75 p-5 shadow-[0_18px_40px_-14px_rgba(45,24,18,0.28)]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgSrc}
                    alt={trip.name}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#1E1315]/76 via-[#1E1315]/14 to-[#1E1315]/82" />

                  <div className="relative z-10 flex items-start justify-between gap-2.5">
                    <div className="space-y-1.5 min-w-0">
                      {idx === 0 && (
                        <span className="glass-dusk inline-flex rounded-full px-2.5 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-[0.10em] text-[#E8A07A]">
                          {trip.badge || "Signature"}
                        </span>
                      )}
                      <h3 className="font-display text-[19px] sm:text-[20px] font-bold tracking-[-0.02em] leading-snug text-[#F5EDE4] group-hover:text-[#E8A07A] transition-colors line-clamp-2">
                        {trip.name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 tabular-meta text-[12px] font-medium text-[#CBB9B0]">
                        <span>
                          {trip.days} Days ·{" "}
                          {trip.maxAltitude.toLocaleString("en-US")}m ·
                        </span>
                        <TripPriceDisplay
                          trip={trip}
                          variant="dusk"
                          prefix="From "
                        />
                      </div>
                    </div>

                    <CompareToggleButton
                      slug={trip.slug}
                      variant="dusk"
                      className="shrink-0"
                    />
                  </div>

                  <TripElevationContour
                    seedIndex={idx}
                    summitLabel={summitText}
                    className="bottom-[16%] h-28"
                  />

                  <div className="glass-dusk relative z-10 flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[12.5px] font-semibold text-[#F5EDE4] group-hover:border-[#E8A07A]/55 group-hover:bg-white/14 transition-all">
                    <span>View Expedition</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#E8A07A] transition-transform duration-300 group-hover:translate-x-0.5" />
                  </div>
                </GlassCard>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Unobstructed Full-Width Nepal / Kathmandu Heritage Architectural Vector Skyline */}
      <NepalSkylineFrieze />
    </section>
  );
}
