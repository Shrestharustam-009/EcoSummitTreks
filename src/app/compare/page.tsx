import { Suspense } from "react";
import type { Metadata } from "next";
import ComparePackagesClient, {
  type CompareTripDTO,
} from "@/components/redesign/ComparePackagesClient";
import {
  getHomepageConfig,
  getPublishedTrips,
  getSiteSettings,
} from "@/lib/data";
import { buildPageMetadata } from "@/lib/seo";
import { formatSeasonRange } from "@/lib/weather-locations";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, homepageConfig] = await Promise.all([
    getSiteSettings(),
    getHomepageConfig(),
  ]);
  const brand = homepageConfig.brandShortName || settings.siteName;
  return buildPageMetadata("/compare", {
    title: `Compare Himalayan Treks & Expeditions`,
    description: `Compare elevation, duration, difficulty, best seasons, inclusions, and multi-currency pricing side by side across ${brand} packages.`,
  });
}

export default async function ComparePage() {
  const [publishedTrips, homepageConfig, settings] = await Promise.all([
    getPublishedTrips(),
    getHomepageConfig(),
    getSiteSettings(),
  ]);

  const brandName = homepageConfig.brandShortName || settings.siteName;

  const trips: CompareTripDTO[] = publishedTrips.map((t) => {
    const reviewCount = t.reviews.length;
    const avgRating =
      reviewCount > 0
        ? Math.round(
            (t.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount) * 10
          ) / 10
        : null;

    const flatIncludes =
      t.includes.length > 0
        ? t.includes
        : (t.includeGroups ?? []).flatMap((g) => g.items);
    const flatExcludes =
      t.excludes.length > 0
        ? t.excludes
        : (t.excludeGroups ?? []).flatMap((g) => g.items);

    return {
      id: t.id,
      slug: t.slug,
      name: t.name,
      country: t.country,
      region: t.region ?? null,
      area: t.area,
      categories: t.categories,
      days: t.days,
      maxAltitude: t.maxAltitude,
      difficulty: t.difficulty,
      price: t.price,
      priceUsd: t.priceUsd ?? null,
      priceEur: t.priceEur ?? null,
      currencyPrices: t.currencyPrices ?? {},
      priceDisplayMode: t.priceDisplayMode,
      bestSeason: formatSeasonRange(t.seasonMonths) || "Mar–May · Sep–Nov",
      groupMax: t.groupMax,
      accommodationSummary: t.accommodationSummary ?? null,
      mealsSummary: t.mealsSummary ?? null,
      transportSummary: t.transportSummary ?? null,
      highlights: t.highlights.slice(0, 5),
      includes: flatIncludes.slice(0, 6),
      excludes: flatExcludes.slice(0, 4),
      image: t.image,
      tagline: t.tagline,
      isFeatured: t.isFeatured,
      badge: t.badge ?? null,
      avgRating,
      reviewCount,
    };
  });

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#ECF0EB] pt-32 pb-20">
          <div className="mx-auto max-w-[1160px] px-6 lg:px-10">
            <div className="glass-sunset h-96 rounded-3xl animate-pulse" />
          </div>
        </div>
      }
    >
      <ComparePackagesClient trips={trips} brandName={brandName} />
    </Suspense>
  );
}
