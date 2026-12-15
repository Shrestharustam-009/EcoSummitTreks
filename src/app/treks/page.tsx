import type { Metadata } from "next";
import { TreksDirectoryClient } from "@/components/treks/TreksDirectoryClient";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getHomepageConfig,
  getPublishedTrekRoutes,
  getSiteSettings,
} from "@/lib/data";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/treks");
}

export default async function TreksDirectoryPage() {
  const [treks, homepageConfig, settings] = await Promise.all([
    getPublishedTrekRoutes(),
    getHomepageConfig(),
    getSiteSettings(),
  ]);

  const brandName = homepageConfig.brandShortName || settings.siteName;

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Treks Directory", path: "/treks" },
        ])}
      />
      <TreksDirectoryClient treks={treks} brandName={brandName} />
    </>
  );
}
