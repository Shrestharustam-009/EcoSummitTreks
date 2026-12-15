import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getHomepageConfig,
  getPublishedTrekRoutes,
  getSiteSettings,
  getTrekRouteBySlug,
} from "@/lib/data";
import { buildBreadcrumbJsonLd, buildTrekRouteMetadata } from "@/lib/seo";
import RouteDetailsClient from "./RouteDetailsClient";

export async function generateStaticParams() {
  const treks = await getPublishedTrekRoutes();
  return treks.map((trek) => ({
    slug: trek.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [trek, settings] = await Promise.all([
    getTrekRouteBySlug(slug),
    getSiteSettings(),
  ]);

  if (!trek) {
    return {
      title: "Route Dossier Not Found",
      robots: { index: false, follow: false },
    };
  }

  return buildTrekRouteMetadata(trek, settings);
}

async function RouteDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [trek, homepageConfig, settings] = await Promise.all([
    getTrekRouteBySlug(slug),
    getHomepageConfig(),
    getSiteSettings(),
  ]);

  if (!trek) {
    return (
      <div className="min-h-[75vh] bg-[#ECF0EB] pt-28 flex flex-col items-center justify-center px-6 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
          Survey Ledger
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#15201B]">
          Route Dossier Not Found
        </h1>
        <p className="mt-3 text-[15px] text-[#3A4A42] max-w-md leading-relaxed">
          This technical route specification could not be found in our survey
          archive.
        </p>
        <Link
          href="/treks"
          className="mt-6 rounded-full bg-[#2D634E] hover:bg-[#214D3C] px-6 py-2.5 text-sm font-semibold text-[#F7FAF7] transition-colors"
        >
          Browse All Treks
        </Link>
      </div>
    );
  }

  const brandName = homepageConfig.brandShortName || settings.siteName;

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Treks Directory", path: "/treks" },
          { name: trek.name, path: `/route/${trek.slug}` },
        ])}
      />
      <RouteDetailsClient trek={trek} brandName={brandName} />
    </>
  );
}

export default function RouteDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#ECF0EB] flex items-center justify-center">
          <p className="text-sm font-medium text-[#2D634E]">
            Loading Expedition Dossier…
          </p>
        </div>
      }
    >
      <RouteDetailContent params={params} />
    </Suspense>
  );
}
