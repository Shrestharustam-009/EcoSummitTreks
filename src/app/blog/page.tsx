import type { Metadata } from "next";
import { Suspense } from "react";
import { BlogCatalogClient } from "@/components/blog/BlogCatalogClient";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getHomepageConfig,
  getPublishedJournalPosts,
  getSiteSettings,
} from "@/lib/data";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return buildPageMetadata("/blog", {
    title: `Field Notes & Trail Guides | ${settings.siteName}`,
    description:
      "Expert Nepal trekking guides, altitude preparation tips, trail stories, and seasonal insights from our local Himalayan mountain guides.",
  });
}

async function BlogCatalogSection() {
  const [posts, homepageConfig, settings] = await Promise.all([
    getPublishedJournalPosts(),
    getHomepageConfig(),
    getSiteSettings(),
  ]);
  const brandName = homepageConfig.brandShortName || settings.siteName;
  return <BlogCatalogClient posts={posts} brandName={brandName} />;
}

export default function BlogPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Field Notes", path: "/blog" },
        ])}
      />
      <Suspense
        fallback={
          <div className="min-h-[75vh] bg-[#EDF1EC] flex items-center justify-center text-sm font-medium text-[#2D634E]">
            Loading field notes…
          </div>
        }
      >
        <BlogCatalogSection />
      </Suspense>
    </>
  );
}
