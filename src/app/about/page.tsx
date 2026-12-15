import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Award, ShieldCheck } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import GlassCard from "@/components/storefront/GlassCard";
import TopographicContours from "@/components/redesign/TopographicContours";
import { renderBlogMarkdown } from "@/lib/blog-markdown";
import {
  getCompanyPageBySlug,
  getHomepageConfig,
  getPublishedCompanyCertificates,
  getSiteSettings,
} from "@/lib/data";
import { REDESIGN_MEDIA, resolveMediaUrl } from "@/lib/media";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

const FALLBACK_STATS = [
  { value: "18+", label: "Years Guiding" },
  { value: "1,200+", label: "Happy Trekkers" },
  { value: "1:3", label: "Guide Ratio" },
  { value: "TAAN · NMA", label: "Certified" },
];

export async function generateMetadata(): Promise<Metadata> {
  const page =
    (await getCompanyPageBySlug("about")) ??
    (await getCompanyPageBySlug("about-us"));
  return buildPageMetadata("/about", {
    title: page?.metaTitle || page?.title || "About Us",
    description: page?.metaDescription || page?.subtitle,
    ogImage: page?.heroImage || undefined,
  });
}

async function AboutContentSection() {
  const [aboutPage, aboutUsFallback, certificates, settings, homepageConfig] =
    await Promise.all([
      getCompanyPageBySlug("about"),
      getCompanyPageBySlug("about-us"),
      getPublishedCompanyCertificates(),
      getSiteSettings(),
      getHomepageConfig(),
    ]);
  const page = aboutPage ?? aboutUsFallback;

  const heroSrc = resolveMediaUrl(
    page?.heroImage || homepageConfig.aboutMainImage,
    REDESIGN_MEDIA.aboutExpedition
  );
  const brandName = homepageConfig.brandShortName || settings.siteName;
  const stats =
    homepageConfig.aboutStats.length > 0
      ? homepageConfig.aboutStats.slice(0, 4)
      : FALLBACK_STATS;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#ECF0EB] text-[#15201B] pt-28 md:pt-32 pb-20">
      <TopographicContours corners={["bottom-left", "top-right"]} />

      <div className="relative z-10 mx-auto max-w-[1160px] px-6 lg:px-10 space-y-14">
        {/* Editorial Header */}
        <header className="space-y-5 border-b border-[#15201B]/10 pb-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
              {(page?.eyebrow || "Our Story & Heritage").replace(
                /^\d+\s*[\/—–-]\s*/,
                ""
              )}
            </span>
            {settings.registrationNo && (
              <span className="glass-sunset rounded-full px-3.5 py-1 text-xs font-semibold text-[#62746A] tabular-meta">
                {settings.registrationNo}
              </span>
            )}
          </div>

          <h1 className="font-display text-[clamp(2.1rem,4vw,3.3rem)] font-bold tracking-[-0.032em] leading-[1.06] text-[#15201B] max-w-4xl">
            {page?.title || `About ${brandName}`}
          </h1>

          {page?.subtitle && (
            <p className="max-w-2xl text-[15px] sm:text-[16px] leading-[1.68] text-[#3A4A42]">
              {page.subtitle}
            </p>
          )}
        </header>

        {/* Hero Visual + 4-Metric Liquid Glass Trust Strip */}
        <div className="space-y-5">
          <div className="overflow-hidden rounded-3xl border border-white/75 bg-[#DFE8DF] aspect-[16/9] max-h-[500px] shadow-[0_20px_50px_-16px_rgba(18, 36, 28,0.2)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={heroSrc}
              alt={page?.title || brandName}
              className="h-full w-full object-cover grayscale sepia-[0.12] contrast-[1.04] hover:grayscale-0 hover:sepia-0 transition-all duration-700"
            />
          </div>

          <GlassCard
            variant="sunset"
            hoverLift={false}
            className="rounded-2xl"
          >
            <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#15201B]/10 px-4 py-4">
              {stats.map((stat, idx) => (
                <div
                  key={`${stat.label}-${idx}`}
                  className="px-3 py-1.5 text-center"
                >
                  <p className="font-display tabular-meta text-[19px] lg:text-[22px] font-bold text-[#15201B] whitespace-nowrap">
                    {stat.value}
                  </p>
                  <p className="text-[11.5px] font-medium text-[#62746A] mt-0.5 whitespace-nowrap">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Highlights Grid */}
        {page && page.highlights.length > 0 && (
          <section className="grid gap-5 sm:grid-cols-2">
            {page.highlights.map((item, idx) => (
              <GlassCard
                key={`${item.title}-${idx}`}
                as="article"
                variant="sunset"
                className="rounded-2xl p-6 sm:p-7 space-y-2.5"
              >
                {item.imageUrl && (
                  <div className="relative z-10 mb-3 overflow-hidden rounded-xl border border-white/70 bg-white/40 aspect-[16/9]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={resolveMediaUrl(
                        item.imageUrl,
                        REDESIGN_MEDIA.aboutExpedition
                      )}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.10em] text-[#2D634E]">
                    {item.subtitle || "Core Pillar"}
                  </span>
                  <ShieldCheck className="h-4 w-4 text-[#2D634E]" />
                </div>
                <h2 className="relative z-10 font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#15201B]">
                  {item.title}
                </h2>
                {item.description && (
                  <p className="relative z-10 text-[14.5px] leading-relaxed text-[#3A4A42]">
                    {item.description}
                  </p>
                )}
              </GlassCard>
            ))}
          </section>
        )}

        {/* Long-form Editable Markdown Body */}
        {page?.content && (
          <GlassCard
            variant="sunset"
            hoverLift={false}
            className="rounded-3xl p-6 sm:p-10"
          >
            <div className="relative z-10 space-y-4">
              {renderBlogMarkdown(page.content)}
            </div>
          </GlassCard>
        )}

        {/* Official Certificates */}
        {certificates.length > 0 && (
          <section
            id="certificates"
            className="space-y-6 border-t border-[#15201B]/10 pt-12 scroll-mt-28"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1.5">
                <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                  Official Accreditation
                </span>
                <h2 className="font-display text-[clamp(1.75rem,2.6vw,2.35rem)] font-bold tracking-[-0.028em] text-[#15201B]">
                  Licenses &amp; Government Registrations
                </h2>
              </div>
              <Link
                href="/company/legal-documents"
                className="glass-sunset inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-[#15201B] hover:bg-white/85 hover:text-[#2D634E] transition-colors"
              >
                <span>View All Documents</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#2D634E]" />
              </Link>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {certificates.map((cert) => (
                <GlassCard
                  key={cert.id}
                  as="article"
                  variant="sunset"
                  className="flex flex-col rounded-2xl"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden border-b border-white/65 bg-white/55 p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={resolveMediaUrl(
                        cert.imageUrl,
                        REDESIGN_MEDIA.aboutExpedition
                      )}
                      alt={cert.title}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="relative z-10 p-5 space-y-2 flex-1">
                    <div className="flex items-center gap-2 font-sans text-[11px] font-semibold uppercase tracking-[0.10em] text-[#2D634E]">
                      <Award className="h-3.5 w-3.5" />
                      <span>{cert.certificateType}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold tracking-[-0.02em] text-[#15201B]">
                      {cert.title}
                    </h3>
                    {(cert.issuer || cert.registrationNo) && (
                      <p className="text-xs font-medium text-[#62746A] tabular-meta">
                        {[cert.issuer, cert.registrationNo]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                    {cert.description && (
                      <p className="text-[13.5px] text-[#3A4A42] leading-relaxed">
                        {cert.description}
                      </p>
                    )}
                  </div>
                </GlassCard>
              ))}
            </div>
          </section>
        )}

        {/* Bottom CTA */}
        <GlassCard
          variant="sunset"
          hoverLift={false}
          className="rounded-3xl p-6 sm:p-8"
        >
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1.5">
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                Direct Kathmandu Desk
              </p>
              <h2 className="font-display text-2xl sm:text-[26px] font-bold tracking-[-0.025em] text-[#15201B]">
                Plan Your Expedition with {brandName}
              </h2>
            </div>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-[#2D634E] px-6 py-3 text-sm font-semibold text-[#F7FAF7] shadow-[0_10px_24px_-8px_rgba(45, 99, 78,0.45)] hover:bg-[#214D3C] transition-colors"
            >
              <span>Speak With Our Leaders</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#ECF0EB] flex items-center justify-center font-sans text-xs font-semibold uppercase tracking-[0.10em] text-[#2D634E]">
            Loading story…
          </div>
        }
      >
        <AboutContentSection />
      </Suspense>
    </>
  );
}
