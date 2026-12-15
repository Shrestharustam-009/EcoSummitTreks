"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import GlassCard from "@/components/storefront/GlassCard";
import { resolveMediaUrl } from "@/lib/media";
import type { CategoryShowcaseConfigDTO, TripCategoryDTO } from "@/lib/types";
import TripElevationContour from "./TripElevationContour";
import CompareToggleButton from "./CompareToggleButton";
import TripPriceDisplay from "./TripPriceDisplay";
import {
  cleanEyebrow,
  getFallbackTripImage,
  type RedesignTripCardDTO,
} from "./types";

export default function CategoryTripsSlider({
  config,
  categories,
  trips,
}: {
  config: CategoryShowcaseConfigDTO;
  categories: TripCategoryDTO[];
  trips: RedesignTripCardDTO[];
}) {
  const [activeSlug, setActiveSlug] = useState<string>("all");
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [tabBubble, setTabBubble] = useState<{
    left: number;
    width: number;
    opacity: number;
  }>({ left: 0, width: 0, opacity: 0 });

  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const railRef = useRef<HTMLDivElement | null>(null);
  const dragState = useRef<{
    isDown: boolean;
    startX: number;
    scrollLeft: number;
    moved: boolean;
  }>({ isDown: false, startX: 0, scrollLeft: 0, moved: false });

  const visibleCategories = useMemo(() => {
    const active = categories.filter((c) => c.isActive);
    const bySlug = new Map(active.map((c) => [c.slug, c]));
    if (config.selectedCategorySlugs.length > 0) {
      const picked = config.selectedCategorySlugs
        .map((s) => bySlug.get(s))
        .filter((c): c is TripCategoryDTO => Boolean(c));
      if (picked.length > 0) return picked;
    }
    return active;
  }, [categories, config.selectedCategorySlugs]);

  const tripById = useMemo(
    () => new Map(trips.map((t) => [t.id, t])),
    [trips]
  );

  const getTripsForSlug = useCallback(
    (slug: string): RedesignTripCardDTO[] => {
      if (slug === "all") return trips;
      const curatedIds = config.tripsByCategory[slug] ?? [];
      if (curatedIds.length > 0) {
        const curated = curatedIds
          .map((id) => tripById.get(id))
          .filter((t): t is RedesignTripCardDTO => Boolean(t));
        if (curated.length > 0) return curated;
      }
      return trips.filter((t) => t.categories.includes(slug));
    },
    [trips, config.tripsByCategory, tripById]
  );

  const activeTrips = useMemo(
    () => getTripsForSlug(activeSlug),
    [activeSlug, getTripsForSlug]
  );

  const targetTabSlug = hoveredSlug ?? activeSlug;

  const syncTabBubble = useCallback(() => {
    const btn = tabRefs.current[targetTabSlug];
    if (!btn) return;
    setTabBubble({
      left: btn.offsetLeft,
      width: btn.offsetWidth,
      opacity: 1,
    });
  }, [targetTabSlug]);

  useEffect(() => {
    syncTabBubble();
    const raf = requestAnimationFrame(syncTabBubble);
    window.addEventListener("resize", syncTabBubble);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", syncTabBubble);
    };
  }, [syncTabBubble, visibleCategories.length]);

  if (!config.enabled) return null;

  function scrollRail(direction: -1 | 1) {
    const el = railRef.current;
    if (!el) return;
    const step = Math.max(300, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  }

  function handleTabChange(slug: string) {
    setActiveSlug(slug);
    if (railRef.current) {
      railRef.current.scrollTo({ left: 0, behavior: "smooth" });
    }
  }

  return (
    <section
      id="categories"
      className="relative z-[2] w-full overflow-hidden bg-[#E4EBE3] py-14 md:py-20"
    >
      {/* Soft warm amber-rose ambient light orbs refracting gently behind Liquid Glass cards */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <div
          className="absolute -right-24 top-1/4 h-[420px] w-[420px] rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(136, 191, 161, 0.32) 0%, rgba(136, 191, 161, 0) 70%)",
          }}
        />
        <div
          className="absolute -left-24 bottom-8 h-[380px] w-[380px] rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(102, 154, 126, 0.22) 0%, rgba(102, 154, 126, 0) 70%)",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1160px] px-6 lg:px-10 space-y-6">
        {/* Header Row */}
        <div className="space-y-2 max-w-2xl">
          <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
            {cleanEyebrow(config.eyebrow, "Curated Expeditions")}
          </p>
          <h2
            data-reveal-heading
            className="font-display text-[clamp(1.75rem,2.6vw,2.35rem)] font-bold leading-[1.12] tracking-[-0.028em] text-[#15201B]"
          >
            {config.title || "Explore by Category"}
          </h2>
          {config.subtitle && (
            <p className="text-[14.5px] md:text-[15px] leading-[1.68] text-[#3A4A42]">
              {config.subtitle}
            </p>
          )}
        </div>

        {/* Category Tabs + Circular Prev/Next Arrows */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="w-full sm:w-auto overflow-x-auto no-scrollbar pb-1 sm:pb-0">
            <div
              role="tablist"
              aria-label="Expedition categories"
              onMouseLeave={() => setHoveredSlug(null)}
              className="glass-sunset relative inline-flex items-center gap-0.5 rounded-full p-1"
            >
              <span
                aria-hidden="true"
                data-category-glass-bubble
                className="pointer-events-none absolute top-1 bottom-1 rounded-full bg-white/65 border border-white/85 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_4px_14px_rgba(21, 32, 27,0.08)] backdrop-blur-md transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  left: `${tabBubble.left}px`,
                  width: `${tabBubble.width}px`,
                  opacity: tabBubble.opacity,
                }}
              />

              <button
                ref={(el) => {
                  tabRefs.current["all"] = el;
                }}
                type="button"
                role="tab"
                aria-selected={activeSlug === "all"}
                onClick={() => handleTabChange("all")}
                onMouseEnter={() => setHoveredSlug("all")}
                className={`relative z-10 shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                  targetTabSlug === "all"
                    ? "text-[#15201B]"
                    : "text-[#3A4A42] hover:text-[#15201B]"
                }`}
              >
                <span>All</span>
                <span className="tabular-meta inline-flex items-center justify-center rounded-full bg-[#2D634E]/12 px-1.5 py-0.5 text-[10.5px] font-semibold text-[#2D634E]">
                  {trips.length}
                </span>
              </button>

              {visibleCategories.map((cat) => {
                const count = getTripsForSlug(cat.slug).length;
                const isHighlighted = targetTabSlug === cat.slug;
                return (
                  <button
                    key={cat.id}
                    ref={(el) => {
                      tabRefs.current[cat.slug] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={activeSlug === cat.slug}
                    onClick={() => handleTabChange(cat.slug)}
                    onMouseEnter={() => setHoveredSlug(cat.slug)}
                    className={`relative z-10 shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                      isHighlighted
                        ? "text-[#15201B]"
                        : "text-[#3A4A42] hover:text-[#15201B]"
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className="tabular-meta inline-flex items-center justify-center rounded-full bg-[#2D634E]/12 px-1.5 py-0.5 text-[10.5px] font-semibold text-[#2D634E]">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => scrollRail(-1)}
              aria-label="Previous trips"
              className="glass-sunset flex h-9 w-9 items-center justify-center rounded-full text-[#15201B] hover:bg-white/85 hover:text-[#2D634E] transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => scrollRail(1)}
              aria-label="Next trips"
              className="glass-sunset flex h-9 w-9 items-center justify-center rounded-full text-[#15201B] hover:bg-white/85 hover:text-[#2D634E] transition-colors cursor-pointer"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Horizontal Card Slider (Compact 65% Photo / 35% Frosted Dock matching mockup) */}
        {activeTrips.length === 0 ? (
          <GlassCard
            variant="sunset"
            hoverLift={false}
            className="rounded-2xl p-8 text-center"
          >
            <p className="relative z-10 font-display text-xl font-bold tracking-[-0.02em] text-[#15201B]">
              No routes assigned to this category yet.
            </p>
            <p className="relative z-10 mt-1.5 text-[14px] text-[#3A4A42]">
              Select another category tab or view all published expeditions.
            </p>
          </GlassCard>
        ) : (
          <div
            ref={railRef}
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
            className="flex gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory py-1.5 cursor-grab active:cursor-grabbing"
          >
            {activeTrips.map((trip, idx) => {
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
                  className="group w-[82vw] sm:w-[330px] lg:w-[calc((100%-2.5rem)/3)] shrink-0 snap-start"
                >
                  <GlassCard
                    variant="sunset"
                    className="flex h-full flex-col rounded-2xl"
                  >
                    {/* Upper ~65% Full-Bleed Photography + Hover Elevation Curve & Summit Altitude Pill */}
                    <div className="relative h-[205px] w-full overflow-hidden bg-[#162620]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imgSrc}
                        alt={trip.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#15201B]/62 via-[#15201B]/12 to-transparent" />
                      <div className="absolute top-2.5 right-2.5 z-10">
                        <CompareToggleButton
                          slug={trip.slug}
                          variant="card-overlay"
                        />
                      </div>
                      <TripElevationContour
                        seedIndex={idx}
                        summitLabel={summitText}
                        className="bottom-0 h-24"
                      />
                    </div>

                    {/* Lower ~35% Frosted Liquid Glass Bottom Dock */}
                    <div className="relative z-10 flex flex-1 flex-col justify-between gap-2.5 p-4 sm:p-5">
                      <h3 className="font-display text-[17px] sm:text-[18px] font-bold tracking-[-0.02em] leading-snug text-[#15201B] group-hover:text-[#2D634E] transition-colors line-clamp-1">
                        {trip.name}
                      </h3>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 tabular-meta text-[11.5px] font-medium text-[#62746A]">
                          <span>
                            {trip.days} Days ·{" "}
                            {trip.maxAltitude.toLocaleString("en-US")}m ·
                          </span>
                          <TripPriceDisplay
                            trip={trip}
                            variant="compact"
                            prefix={
                              trip.priceDisplayMode === "STARTING_FROM"
                                ? "From "
                                : ""
                            }
                          />
                        </div>
                        <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#2D634E] whitespace-nowrap">
                          <span>View Itinerary</span>
                          <ArrowRight className="h-3 w-3 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </div>
                  </GlassCard>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
