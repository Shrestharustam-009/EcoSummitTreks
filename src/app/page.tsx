import type { Metadata } from "next";
import RedesignHomepageClient from "@/components/redesign/RedesignHomepageClient";
import type {
  RedesignPostDTO,
  RedesignTripCardDTO,
  RedesignTripReviewDTO,
} from "@/components/redesign/types";
import { getGooglePlaceReviews } from "@/lib/google-reviews";
import {
  getDestinationTaxonomy,
  getHomepageConfig,
  getPublishedJournalPosts,
  getPublishedTripReviews,
  getPublishedTrips,
  getSiteSettings,
} from "@/lib/data";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/");
}

export default async function HomePage() {
  const [
    homepageConfig,
    settings,
    publishedTrips,
    taxonomy,
    journalPosts,
    tripReviews,
  ] = await Promise.all([
    getHomepageConfig(),
    getSiteSettings(),
    getPublishedTrips(),
    getDestinationTaxonomy(),
    getPublishedJournalPosts(),
    getPublishedTripReviews(),
  ]);

  const googleData = homepageConfig.reviewsEnabled
    ? await getGooglePlaceReviews(homepageConfig)
    : null;

  const trips: RedesignTripCardDTO[] = publishedTrips.map((t) => ({
    id: t.id,
    slug: t.slug,
    name: t.name,
    categories: t.categories,
    region: t.region,
    area: t.area,
    image: t.image,
    days: t.days,
    maxAltitude: t.maxAltitude,
    price: t.price,
    priceUsd: t.priceUsd,
    priceEur: t.priceEur,
    currencyPrices: t.currencyPrices,
    priceDisplayMode: t.priceDisplayMode,
    priceCurrencyDisplay: t.priceCurrencyDisplay,
    isFeatured: t.isFeatured,
    badge: t.badge,
    tagline: t.tagline,
  }));

  const posts: RedesignPostDTO[] = journalPosts.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    subtitle: p.subtitle,
    excerpt: p.excerpt,
    image: p.image,
    category: p.category,
    readingTimeMin: p.readingTimeMin,
    publishedAt: p.publishedAt,
    isFeatured: p.isFeatured,
  }));

  const reviews: RedesignTripReviewDTO[] = tripReviews.map((r) => ({
    id: r.id,
    tripId: r.tripId,
    tripName: r.tripName,
    tripSlug: r.tripSlug,
    authorName: r.authorName,
    authorCountry: r.authorCountry,
    rating: r.rating,
    title: r.title,
    comment: r.comment,
    tripDate: r.tripDate,
    verified: r.verified,
    createdAt: r.createdAt,
  }));

  return (
    <RedesignHomepageClient
      homepageConfig={homepageConfig}
      settings={settings}
      trips={trips}
      categories={taxonomy.categories}
      posts={posts}
      tripReviews={reviews}
      googleData={googleData}
    />
  );
}
