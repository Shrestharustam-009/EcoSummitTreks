import type { Metadata } from "next";
import { Suspense } from "react";
import { DestinationsCatalogClient } from "@/components/destinations/DestinationsCatalogClient";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getDestinationTaxonomy,
  getPublishedTrips,
} from "@/lib/data";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/destinations");
}

export default async function DestinationsPage() {
  const [trips, taxonomy] = await Promise.all([
    getPublishedTrips(),
    getDestinationTaxonomy(),
  ]);

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Destinations", path: "/destinations" },
        ])}
      />
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#F4E9E0] flex items-center justify-center text-sm font-medium text-[#A8432E]">
            Loading Himalayan Destinations…
          </div>
        }
      >
        <DestinationsCatalogClient trips={trips} taxonomy={taxonomy} />
      </Suspense>
    </>
  );
}
