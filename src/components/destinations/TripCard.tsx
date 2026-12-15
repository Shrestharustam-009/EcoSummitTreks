"use client";

import Link from "next/link";
import { ArrowRight, MapPin, Star } from "lucide-react";
import GlassCard from "@/components/storefront/GlassCard";
import CompareToggleButton from "@/components/redesign/CompareToggleButton";
import TripElevationContour from "@/components/redesign/TripElevationContour";
import TripPriceDisplay from "@/components/redesign/TripPriceDisplay";
import { getFallbackTripImage } from "@/components/redesign/types";
import { resolveMediaUrl } from "@/lib/media";
import type { TripDTO } from "@/lib/types";
import { formatSeasonRange } from "@/lib/weather-locations";

export function TripCard({
  trip,
  index = 0,
  variant = "default",
}: {
  trip: TripDTO;
  index?: number;
  variant?: "default" | "showcase";
}) {
  const reviewCount = trip.reviews.length;
  const avgRating =
    reviewCount > 0
      ? (
          trip.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
        ).toFixed(1)
      : null;

  const imgSrc = resolveMediaUrl(trip.image, getFallbackTripImage(index));
  const summitText = `${trip.maxAltitude.toLocaleString("en-US")}m · ${trip.area || trip.name}`;
  const rawArea = (trip.area || "").trim();
  const rawCountry = (trip.country || "").trim();
  const countryFormatted = rawCountry
    ? rawCountry.charAt(0).toUpperCase() + rawCountry.slice(1)
    : "";
  const locationLabel =
    rawArea &&
    countryFormatted &&
    rawArea.toLowerCase().includes(rawCountry.toLowerCase())
      ? rawArea
      : [rawArea, countryFormatted].filter(Boolean).join(", ");

  const seasonLabel = formatSeasonRange(trip.seasonMonths);
  const isShowcase = variant === "showcase";

  return (
    <Link href={`/destinations/${trip.slug}`} className="group block h-full">
      <GlassCard variant="sunset" className="flex h-full flex-col rounded-2xl">
        {/* Upper ~65% Full-Bleed Himalayan Photography + Hover Ember Contour */}
        <div
          className={`relative w-full overflow-hidden bg-[#2B1817] ${
            isShowcase ? "h-[218px]" : "h-[205px]"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imgSrc}
            alt={trip.name}
            loading={index < 3 ? "eager" : "lazy"}
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#211715]/68 via-[#211715]/14 to-[#211715]/18" />

          {/* Top-left badge or location pill */}
          <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2">
            {trip.badge ? (
              <span className="inline-flex items-center rounded-full border border-white/30 bg-[#A8432E]/90 px-2.5 py-1 text-[11px] font-semibold tracking-[0.02em] text-[#FFF8F2] backdrop-blur-md shadow-xs">
                {trip.badge}
              </span>
            ) : locationLabel ? (
              <span className="inline-flex max-w-[68%] items-center gap-1 rounded-full border border-white/25 bg-[#211715]/52 px-2.5 py-1 text-[11px] font-medium text-[#FFF8F2] backdrop-blur-md">
                <MapPin className="h-3 w-3 shrink-0 text-[#E8A07A]" />
                <span className="truncate">{locationLabel}</span>
              </span>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-1.5 shrink-0">
              {avgRating && (
                <span className="tabular-meta inline-flex shrink-0 items-center gap-1 rounded-full border border-white/25 bg-[#211715]/58 px-2.5 py-1 text-[11px] font-semibold text-[#FFF8F2] backdrop-blur-md">
                  <Star className="h-3 w-3 fill-[#E8A07A] text-[#E8A07A]" />
                  <span>{avgRating}</span>
                  <span className="font-normal text-[#F5EDE4]/70">
                    ({reviewCount})
                  </span>
                </span>
              )}
              <CompareToggleButton slug={trip.slug} variant="card-overlay" />
            </div>
          </div>

          <TripElevationContour
            seedIndex={index}
            summitLabel={summitText}
            className="bottom-0 h-24"
          />
        </div>

        {/* Lower ~35% Frosted Liquid Glass Bottom Dock */}
        <div className="relative z-10 flex flex-1 flex-col justify-between gap-3 p-4 sm:p-5">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-[11.5px] font-medium text-[#78655E]">
              <span className="truncate">
                {trip.difficulty}
                {seasonLabel ? ` · ${seasonLabel}` : ""}
              </span>
              {trip.badge && locationLabel && (
                <span className="truncate text-[#A8432E]/90 font-semibold">
                  {trip.area}
                </span>
              )}
            </div>

            <h3 className="font-display text-[17.5px] sm:text-[18.5px] font-bold tracking-[-0.02em] leading-snug text-[#211715] group-hover:text-[#A8432E] transition-colors line-clamp-1">
              {trip.name}
            </h3>

            {trip.tagline && (
              <p className="text-[13px] leading-[1.55] text-[#4A3C37] line-clamp-2">
                {trip.tagline}
              </p>
            )}
          </div>

          <div className="pt-2.5 border-t border-[#211715]/10 flex flex-wrap items-end justify-between gap-2">
            <div className="min-w-0">
              <span className="tabular-meta block text-[11.5px] font-medium text-[#78655E]">
                {trip.days} {trip.days === 1 ? "Day" : "Days"} ·{" "}
                {trip.maxAltitude.toLocaleString("en-US")}m
              </span>
              {trip.priceDisplayMode === "HIDDEN" ? (
                <span className="font-display block text-[14px] font-bold text-[#211715]">
                  Price on Request
                </span>
              ) : (
                <div className="mt-0.5">
                  <TripPriceDisplay
                    trip={trip}
                    variant="card"
                    prefix={
                      trip.priceDisplayMode === "STARTING_FROM" ? "From " : ""
                    }
                  />
                </div>
              )}
            </div>

            <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#A8432E] whitespace-nowrap">
              <span>View Itinerary</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </GlassCard>
    </Link>
  );
}
