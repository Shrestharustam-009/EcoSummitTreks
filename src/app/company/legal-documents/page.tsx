import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CompanyCertificatesGallery } from "@/components/about/CompanyCertificatesGallery";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getCompanyPageBySlug,
  getPublishedCompanyCertificates,
  getSiteSettings,
} from "@/lib/data";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [page, settings] = await Promise.all([
    getCompanyPageBySlug("legal-documents"),
    getSiteSettings(),
  ]);
  return buildPageMetadata("/company/legal-documents", {
    title:
      page?.metaTitle ||
      page?.title ||
      `Legal Documents & Certificates | ${settings.siteName}`,
    description:
      page?.metaDescription ||
      page?.subtitle ||
      "Official Government of Nepal PAN certificate, company registration papers, and licensed trekking accreditations.",
  });
}

async function LegalDocumentsSection() {
  const [page, certificates] = await Promise.all([
    getCompanyPageBySlug("legal-documents"),
    getPublishedCompanyCertificates(),
  ]);
  if (!page) {
    notFound();
  }
  return (
    <CompanyCertificatesGallery
      certificates={certificates}
      pageMeta={{
        navLabel: page.navLabel,
        eyebrow: page.eyebrow,
        title: page.title,
        subtitle: page.subtitle,
      }}
    />
  );
}

export default function LegalDocumentsPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Company", path: "/about" },
          { name: "Legal Documents", path: "/company/legal-documents" },
        ])}
      />
      <div className="min-h-screen bg-[#ECF0EB] text-[#15201B] font-sans">
        <Suspense
          fallback={
            <div className="min-h-[70vh] flex items-center justify-center text-sm font-medium text-[#2D634E]">
              Loading legal documents &amp; certificates…
            </div>
          }
        >
          <LegalDocumentsSection />
        </Suspense>
      </div>
    </>
  );
}
