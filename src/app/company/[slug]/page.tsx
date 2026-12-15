import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { Suspense } from "react";
import { CompanyPageView } from "@/components/company/CompanyPageView";
import { JsonLd } from "@/components/seo/JsonLd";
import { DEFAULT_COMPANY_PAGES } from "@/lib/company-defaults";
import {
  getCompanyPageBySlug,
  getSiteSettings,
  getVisibleCompanyNavPages,
} from "@/lib/data";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  return DEFAULT_COMPANY_PAGES.filter((p) => !p.isLegalDocs).map((p) => ({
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
    getCompanyPageBySlug(slug),
    getSiteSettings(),
  ]);
  if (!page) {
    return {
      title: "Page Not Found",
      robots: { index: false, follow: false },
    };
  }
  return buildPageMetadata(`/company/${slug}`, {
    title: page.metaTitle || `${page.title} | ${settings.siteName}`,
    description: page.metaDescription || page.subtitle || undefined,
    ogImage: page.heroImage || undefined,
  });
}

async function CompanySlugContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug === "why-french-trekking") {
    redirect("/company/why-nepal-society-treks");
  }
  const [page, navItems] = await Promise.all([
    getCompanyPageBySlug(slug),
    getVisibleCompanyNavPages(),
  ]);

  if (!page) {
    return (
      <div className="min-h-[75vh] bg-[#ECF0EB] pt-28 flex flex-col items-center justify-center px-6 text-center">
        <div className="glass-sunset max-w-md rounded-3xl p-8 space-y-3">
          <h1 className="font-display text-2xl font-bold text-[#15201B]">
            Company Page Not Found
          </h1>
          <p className="text-sm text-[#3A4A42] leading-relaxed">
            This page is unavailable or currently hidden by the administrator.
          </p>
          <Link
            href="/about"
            className="inline-flex items-center justify-center rounded-full bg-[#2D634E] hover:bg-[#214D3C] px-6 py-2.5 text-xs font-semibold text-[#F7FAF7] transition-colors"
          >
            Back to About Us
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
          { name: "Company", path: "/about" },
          { name: page.navLabel, path: `/company/${page.slug}` },
        ])}
      />
      <CompanyPageView page={page} navItems={navItems} />
    </>
  );
}

export default function CompanySubPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[75vh] bg-[#ECF0EB] flex items-center justify-center text-sm font-medium text-[#2D634E]">
          Loading company details…
        </div>
      }
    >
      <CompanySlugContent params={params} />
    </Suspense>
  );
}
