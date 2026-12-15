import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { TripDetailView } from "@/components/destinations/TripDetailView";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getAllTripSlugs,
  getHomepageConfig,
  getRelatedTrips,
  getSiteSettings,
  getTripBySlug,
} from "@/lib/data";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildTouristTripJsonLd,
  buildTripMetadata,
} from "@/lib/seo";

export async function generateStaticParams() {
  const slugs = await getAllTripSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [trip, settings] = await Promise.all([
    getTripBySlug(slug),
    getSiteSettings(),
  ]);

  if (!trip) {
    return {
      title: "Route Not Found",
      description:
        "That Himalayan journey could not be located in our expedition ledger.",
      robots: { index: false, follow: false },
    };
  }

  return buildTripMetadata(trip, settings);
}

async function DestinationDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [trip, settings, homepageConfig] = await Promise.all([
    getTripBySlug(slug),
    getSiteSettings(),
    getHomepageConfig(),
  ]);

  if (!trip) {
    return (
      <div className="min-h-[75vh] bg-[#F4E9E0] pt-28 flex flex-col items-center justify-center px-6 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#A8432E]">
          Expedition Not Found
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#211715]">
          Route Not Found
        </h1>
        <p className="mt-2.5 text-[15px] text-[#4A3C37] max-w-md leading-relaxed">
          That Himalayan journey could not be located in our expedition ledger.
        </p>
        <Link
          href="/destinations"
          className="mt-6 rounded-full bg-[#A8432E] hover:bg-[#8C3422] px-6 py-2.5 text-sm font-semibold text-[#FFF8F2] transition-colors"
        >
          Browse All Destinations
        </Link>
      </div>
    );
  }

  const related = await getRelatedTrips(
    trip.slug,
    trip.region,
    trip.categories,
    4
  );
  const brandName = homepageConfig.brandShortName || settings.siteName;

  return (
    <>
      <JsonLd data={buildTouristTripJsonLd(trip, settings)} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Destinations", path: "/destinations" },
          { name: trip.name, path: `/destinations/${trip.slug}` },
        ])}
      />
      {trip.faqs.length > 0 && <JsonLd data={buildFaqJsonLd(trip.faqs)} />}
      <TripDetailView
        trip={trip}
        related={related}
        brandName={brandName}
        whatsappNumber={settings.whatsappNumber}
        bookingWhatsappNumber={
          settings.bookingWhatsappNumber ||
          settings.whatsappNumber ||
          settings.contactPhone
        }
        contactEmail={settings.contactEmail}
        expertAdviceAvatarUrl={settings.expertAdviceAvatarUrl}
      />
    </>
  );
}

export default function DestinationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F4E9E0] flex items-center justify-center text-sm font-medium text-[#A8432E]">
          Loading Expedition Dossier…
        </div>
      }
    >
      <DestinationDetailContent params={params} />
    </Suspense>
  );
}
