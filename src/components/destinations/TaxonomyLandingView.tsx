import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Clock,
  Compass,
  MapPin,
  Mountain,
} from "lucide-react";
import { PaginatedTripGrid } from "@/components/destinations/PaginatedTripGrid";
import TopographicContours from "@/components/redesign/TopographicContours";
import GlassCard from "@/components/storefront/GlassCard";
import { renderBlogMarkdown } from "@/lib/blog-markdown";
import { REDESIGN_MEDIA, resolveMediaUrl } from "@/lib/media";
import type { TripDTO } from "@/lib/types";

export interface TaxonomySiblingLink {
  label: string;
  href: string;
  active?: boolean;
}

export interface TaxonomyBreadcrumb {
  label: string;
  href?: string;
}

export function TaxonomyLandingView({
  eyebrow,
  title,
  description,
  heroImage,
  breadcrumbs,
  trips,
  siblingTitle,
  siblings,
  guideTitle,
  guideContent,
}: {
  eyebrow: string;
  title: string;
  description: string;
  heroImage: string;
  breadcrumbs: TaxonomyBreadcrumb[];
  trips: TripDTO[];
  siblingTitle: string;
  siblings: TaxonomySiblingLink[];
  guideTitle?: string;
  guideContent?: string;
}) {
  const maxAlt =
    trips.length > 0 ? Math.max(...trips.map((t) => t.maxAltitude)) : 0;
  const minDays =
    trips.length > 0 ? Math.min(...trips.map((t) => t.days)) : 0;
  const maxDays =
    trips.length > 0 ? Math.max(...trips.map((t) => t.days)) : 0;

  const resolvedHero = resolveMediaUrl(heroImage, REDESIGN_MEDIA.tripKhumbu);

  return (
    <div className="min-h-screen bg-[#F4E9E0] text-[#211715]">
      {/* Deep Reddish Alpenglow Dusk Hero Banner */}
      <section
        className="relative overflow-hidden pt-28 md:pt-32 pb-12 text-[#F5EDE4]"
        style={{
          background: "linear-gradient(180deg, #2B1817 0%, #1E1315 100%)",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={resolvedHero}
          alt={title}
          className="absolute inset-0 h-full w-full object-cover opacity-42"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(43,24,23,0.72) 0%, rgba(30,19,21,0.82) 58%, rgba(30,19,21,0.96) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/2 h-[320px] w-[720px] -translate-x-1/2 rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(ellipse, rgba(232, 160, 122, 0.24) 0%, rgba(232, 160, 122, 0) 70%)",
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1160px] px-6 lg:px-10 space-y-5">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-[#CBB9B0]"
          >
            {breadcrumbs.map((bc, idx) => (
              <span
                key={`${bc.label}-${idx}`}
                className="inline-flex items-center gap-2"
              >
                {idx > 0 && <span className="opacity-45">/</span>}
                {bc.href ? (
                  <Link
                    href={bc.href}
                    className="hover:text-[#E8A07A] transition-colors"
                  >
                    {bc.label}
                  </Link>
                ) : (
                  <span className="text-[#E8A07A] font-semibold">
                    {bc.label}
                  </span>
                )}
              </span>
            ))}
          </nav>

          <div className="max-w-3xl space-y-3">
            <p className="glass-dusk inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.11em] text-[#E8A07A]">
              <MapPin className="h-3.5 w-3.5" />
              <span>{eyebrow}</span>
            </p>

            <h1 className="font-display text-[clamp(2rem,3.8vw,3rem)] font-bold tracking-[-0.03em] leading-[1.08] text-[#F5EDE4]">
              {title}
            </h1>

            <p className="text-[15px] md:text-[16px] text-[#F5EDE4]/80 leading-[1.68] max-w-2xl">
              {description}
            </p>
          </div>

          <dl className="flex flex-wrap gap-2.5 pt-1">
            <div className="glass-dusk inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs">
              <Compass className="h-3.5 w-3.5 text-[#E8A07A]" />
              <dt className="text-[#CBB9B0]">Routes:</dt>
              <dd className="tabular-meta font-semibold text-[#F5EDE4]">
                {trips.length} Guided{" "}
                {trips.length === 1 ? "Itinerary" : "Itineraries"}
              </dd>
            </div>

            {trips.length > 0 && (
              <>
                <div className="glass-dusk inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs">
                  <Mountain className="h-3.5 w-3.5 text-[#E8A07A]" />
                  <dt className="text-[#CBB9B0]">Apex:</dt>
                  <dd className="tabular-meta font-semibold text-[#F5EDE4]">
                    {maxAlt.toLocaleString("en-US")} m
                  </dd>
                </div>

                <div className="glass-dusk inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs">
                  <Clock className="h-3.5 w-3.5 text-[#E8A07A]" />
                  <dt className="text-[#CBB9B0]">Duration:</dt>
                  <dd className="tabular-meta font-semibold text-[#F5EDE4]">
                    {minDays === maxDays
                      ? `${minDays} days`
                      : `${minDays}–${maxDays} days`}
                  </dd>
                </div>
              </>
            )}
          </dl>
        </div>
      </section>

      {/* Main Content */}
      <div className="relative overflow-hidden py-12 md:py-16">
        <TopographicContours corners={["bottom-left", "top-right"]} />
        <div className="relative z-10 mx-auto max-w-[1160px] px-6 lg:px-10 space-y-8">
          {/* Sibling Navigation Pills */}
          {siblings.length > 0 && (
            <GlassCard
              variant="sunset"
              hoverLift={false}
              className="rounded-2xl p-4 sm:p-5"
            >
              <div className="relative z-10 space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#A8432E]">
                  {siblingTitle}
                </p>
                <div className="flex flex-wrap gap-2">
                  {siblings.map((sib) => (
                    <Link
                      key={sib.href}
                      href={sib.href}
                      className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition-all ${
                        sib.active
                          ? "bg-[#A8432E] text-[#FFF8F2] font-semibold shadow-xs"
                          : "border border-white/80 bg-white/60 text-[#4A3C37] hover:border-[#A8432E]/45 hover:bg-white/85 hover:text-[#A8432E]"
                      }`}
                    >
                      {sib.label}
                    </Link>
                  ))}
                </div>
              </div>
            </GlassCard>
          )}

          {/* Trips Grid */}
          {trips.length > 0 ? (
            <PaginatedTripGrid trips={trips} pageSize={6} variant="showcase" />
          ) : (
            <GlassCard
              variant="sunset"
              hoverLift={false}
              className="rounded-3xl p-8 md:p-10 text-center"
            >
              <div className="relative z-10 space-y-3.5 max-w-lg mx-auto">
                <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#211715]">
                  Bespoke {title} Departures Available
                </h2>
                <p className="text-[14.5px] text-[#4A3C37] leading-relaxed">
                  Our Kathmandu logistics desk organizes custom guided departures
                  across this corridor year-round. Explore all open routes or
                  request a tailored itinerary.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <Link
                    href="/destinations"
                    className="rounded-full border border-white/85 bg-white/70 px-5 py-2.5 text-[13px] font-semibold text-[#211715] hover:border-[#A8432E]/45 hover:text-[#A8432E] transition-colors"
                  >
                    Browse All Destinations
                  </Link>
                  <Link
                    href="/contact"
                    className="rounded-full bg-[#A8432E] hover:bg-[#8C3422] px-5 py-2.5 text-[13px] font-semibold text-[#FFF8F2] transition-colors"
                  >
                    Request Custom Route
                  </Link>
                </div>
              </div>
            </GlassCard>
          )}

          {/* Custom Route Callout */}
          <GlassCard
            variant="sunset"
            hoverLift={false}
            className="rounded-3xl p-6 sm:p-8"
          >
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="space-y-1.5 max-w-2xl">
                <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#A8432E]">
                  Kathmandu Operations Desk · Direct Planning
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#211715]">
                  Need a Custom Paced Itinerary in {title}?
                </h2>
                <p className="text-[14.5px] text-[#4A3C37] leading-relaxed">
                  Every trek is led by licensed Nepali mountain guides with
                  flexible acclimatization days, permit handling, and private
                  departures built around your dates.
                </p>
              </div>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#A8432E] hover:bg-[#8C3422] px-6 py-3 text-[13.5px] font-semibold text-[#FFF8F2] shrink-0 transition-colors shadow-sm"
              >
                <span>Plan Custom Expedition</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </GlassCard>

          {/* Admin-Managed Regional Trail Guide */}
          {guideContent && guideContent.trim().length > 0 && (
            <GlassCard
              variant="sunset"
              hoverLift={false}
              as="article"
              data-region-guide="true"
              className="rounded-3xl p-6 sm:p-10"
            >
              <div className="relative z-10">
                <div className="mb-6 pb-4 border-b border-[#211715]/10 space-y-1.5">
                  <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.11em] text-[#A8432E]">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Regional Trail Guide</span>
                  </p>
                  <h2 className="font-display text-2xl sm:text-[28px] font-bold tracking-[-0.025em] text-[#211715]">
                    {guideTitle?.trim() || `Complete ${title} Overview`}
                  </h2>
                </div>

                <div className="region-guide-prose space-y-4">
                  {renderBlogMarkdown(guideContent)}
                </div>
              </div>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
}
