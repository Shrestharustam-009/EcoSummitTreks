import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { TravelInfoPageView } from "@/components/travel-info/TravelInfoPageView";
import { JsonLd } from "@/components/seo/JsonLd";
import { DEFAULT_TRAVEL_INFO_PAGES } from "@/lib/travel-info-defaults";
import {
  getSiteSettings,
  getTravelInfoPageBySlug,
  getVisibleTravelInfoNavPages,
} from "@/lib/data";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  return DEFAULT_TRAVEL_INFO_PAGES.map((p) => ({
    slug: p.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [page, settings] = await Promise.all([
    getTravelInfoPageBySlug(slug),
    getSiteSettings(),
  ]);
  if (!page) {
    return {
      title: "Page Not Found",
      robots: { index: false, follow: false },
    };
  }
  return buildPageMetadata(`/travel-info/${slug}`, {
    title: page.metaTitle || `${page.title} | ${settings.siteName}`,
    description: page.metaDescription || page.subtitle || undefined,
    ogImage: page.heroImage || undefined,
  });
}

async function TravelInfoSlugContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [page, navItems] = await Promise.all([
    getTravelInfoPageBySlug(slug),
    getVisibleTravelInfoNavPages(),
  ]);

  if (!page) {
    return (
      <div className="min-h-[75vh] bg-[#ECF0EB] pt-28 flex flex-col items-center justify-center px-6 text-center">
        <div className="glass-sunset max-w-md rounded-3xl p-8 space-y-3">
          <h1 className="font-display text-2xl font-bold text-[#15201B]">
            Travel Guide Not Found
          </h1>
          <p className="text-sm text-[#3A4A42] leading-relaxed">
            This guide is unavailable or currently hidden by the administrator.
          </p>
          <Link
            href="/destinations"
            className="inline-flex items-center justify-center rounded-full bg-[#2D634E] hover:bg-[#214D3C] px-6 py-2.5 text-xs font-semibold text-[#F7FAF7] transition-colors"
          >
            Browse Treks
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Travel Info", path: "/travel-info" },
          { name: page.navLabel, path: `/travel-info/${page.slug}` },
        ])}
      />
      <TravelInfoPageView page={page} navItems={navItems} />
    </>
  );
}

export default function TravelInfoSubPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[75vh] bg-[#ECF0EB] flex items-center justify-center text-sm font-medium text-[#2D634E]">
          Loading travel information…
        </div>
      }
    >
      <TravelInfoSlugContent params={params} />
    </Suspense>
  );
}
