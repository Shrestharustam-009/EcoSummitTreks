import { REDESIGN_MEDIA } from "@/lib/media";
import type {
  TripCurrencyDisplayMode,
  TripPriceDisplayMode,
} from "@/lib/types";

export interface RedesignTripCardDTO {
  id: string;
  slug: string;
  name: string;
  categories: string[];
  region?: string | null;
  area: string;
  image: string;
  days: number;
  maxAltitude: number;
  price: number;
  priceUsd?: number | null;
  priceEur?: number | null;
  currencyPrices?: Record<string, number>;
  priceDisplayMode: TripPriceDisplayMode;
  priceCurrencyDisplay: TripCurrencyDisplayMode;
  isFeatured: boolean;
  badge?: string | null;
  tagline: string;
}

export interface RedesignTripReviewDTO {
  id: string;
  tripId: string;
  tripName: string;
  tripSlug: string;
  authorName: string;
  authorCountry: string | null;
  rating: number;
  title: string | null;
  comment: string;
  tripDate: string | null;
  verified: boolean;
  createdAt: string;
}

export interface RedesignPostDTO {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  image: string;
  category: string;
  readingTimeMin: number;
  publishedAt: string;
  isFeatured: boolean;
}

export function formatTripPrice(trip: {
  price: number;
  priceUsd?: number | null;
  priceEur?: number | null;
  priceDisplayMode?: TripPriceDisplayMode;
  priceCurrencyDisplay?: TripCurrencyDisplayMode;
}): string {
  if (trip.priceDisplayMode === "HIDDEN") {
    return "ON REQUEST";
  }
  if (
    trip.priceCurrencyDisplay === "EUR" &&
    trip.priceEur &&
    trip.priceEur > 0
  ) {
    return `€${trip.priceEur.toLocaleString("en-US")}`;
  }
  if (trip.priceUsd && trip.priceUsd > 0) {
    return `$${trip.priceUsd.toLocaleString("en-US")}`;
  }
  if (trip.price > 0) {
    return `NPR ${trip.price.toLocaleString("en-US")}`;
  }
  return "ON REQUEST";
}

export function cleanEyebrow(
  raw: string | null | undefined,
  fallback: string
): string {
  const cleaned = (raw ?? "")
    .trim()
    .replace(/^\d+\s*[\/—–-]\s*/, "")
    .trim();
  return cleaned || fallback;
}

export function formatDisplayDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatMonthYear(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

const TRIP_FALLBACKS = [
  REDESIGN_MEDIA.tripKhumbu,
  REDESIGN_MEDIA.tripAnnapurna,
  REDESIGN_MEDIA.tripManaslu,
] as const;

export function getFallbackTripImage(index: number): string {
  return TRIP_FALLBACKS[((index % TRIP_FALLBACKS.length) + TRIP_FALLBACKS.length) % TRIP_FALLBACKS.length];
}

const RIDGE_PROFILES = [
  {
    points: "0,52 38,44 74,47 118,28 154,34 196,12 238,29 282,21 320,38",
    peak: { x: 196, y: 12 },
  },
  {
    points: "0,54 46,42 88,36 132,14 176,30 222,22 268,39 320,46",
    peak: { x: 132, y: 14 },
  },
  {
    points: "0,48 52,39 102,44 148,26 198,32 246,11 286,27 320,42",
    peak: { x: 246, y: 11 },
  },
] as const;

export function buildElevationRidgeSvg(seedIndex: number) {
  const idx =
    ((seedIndex % RIDGE_PROFILES.length) + RIDGE_PROFILES.length) %
    RIDGE_PROFILES.length;
  return RIDGE_PROFILES[idx];
}
