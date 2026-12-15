import Link from "next/link";
import { ArrowRight, ChevronRight, Compass, Phone } from "lucide-react";
import TopographicContours from "@/components/redesign/TopographicContours";
import GlassCard from "@/components/storefront/GlassCard";
import { renderBlogMarkdown } from "@/lib/blog-markdown";
import { REDESIGN_MEDIA, resolveMediaUrl } from "@/lib/media";
import type { TravelInfoNavItemDTO, TravelInfoPageDTO } from "@/lib/types";

export function TravelInfoPageView({
  page,
  navItems,
}: {
  page: TravelInfoPageDTO;
  navItems: TravelInfoNavItemDTO[];
}) {
  const heroSrc = page.heroImage
    ? resolveMediaUrl(page.heroImage, REDESIGN_MEDIA.tripKhumbu)
    : null;

  return (
    <div
      data-travel-info-page={page.slug}
      className="relative min-h-screen overflow-x-clip bg-[#ECF0EB] text-[#15201B] font-sans"
    >
      <TopographicContours corners={["bottom-left", "top-right"]} />

      {/* Editorial Header Band */}
      <div className="relative z-10 border-b border-[#15201B]/8 pt-28 md:pt-32 pb-10">
        <div className="mx-auto max-w-[1160px] px-6 lg:px-10 space-y-4">
          <nav
            aria-label="Breadcrumb"
            className="text-xs font-medium flex flex-wrap items-center gap-2 text-[#62746A]"
          >
            <Link href="/" className="hover:text-[#2D634E] transition-colors">
              Home
            </Link>
            <span className="opacity-45">/</span>
            <Link
              href="/travel-info"
              className="hover:text-[#2D634E] transition-colors"
            >
              Travel Info
            </Link>
            <span className="opacity-45">/</span>
            <span className="text-[#2D634E] font-semibold">
              {page.navLabel}
            </span>
          </nav>

          <div className="space-y-2 max-w-3xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
              {(page.eyebrow || "Travel Info").replace(/^\d+\s*[\/—–-]\s*/, "")}
            </p>
            <h1 className="font-display text-[clamp(2rem,3.6vw,2.9rem)] font-bold text-[#15201B] tracking-[-0.03em] leading-[1.08]">
              {page.title}
            </h1>
            {page.subtitle && (
              <p className="text-[15px] text-[#3A4A42] leading-[1.68] max-w-2xl">
                {page.subtitle}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Main Content + Right Travel Information Sidebar */}
      <div className="relative z-10 mx-auto max-w-[1160px] px-6 lg:px-10 py-10 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-8 items-start">
          {/* Left Main Content */}
          <div className="space-y-6 min-w-0">
            {heroSrc && (
              <div className="rounded-3xl border border-white/80 bg-[#DFE8DF] overflow-hidden shadow-md aspect-[16/9] max-h-[380px] w-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={heroSrc}
                  alt={page.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            {page.content.trim() && (
              <GlassCard
                variant="sunset"
                hoverLift={false}
                className="rounded-3xl p-6 sm:p-8"
              >
                <div className="relative z-10 space-y-4">
                  {renderBlogMarkdown(page.content)}
                </div>
              </GlassCard>
            )}

            {page.highlights.length > 0 && (
              <section className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {page.highlights.map((card, idx) => (
                  <GlassCard
                    key={`${card.title}-${idx}`}
                    as="article"
                    variant="sunset"
                    data-travel-info-highlight="true"
                    className="rounded-2xl flex flex-col"
                  >
                    {card.imageUrl && (
                      <div className="aspect-[16/10] w-full bg-[#DFE8DF] overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={resolveMediaUrl(
                            card.imageUrl,
                            REDESIGN_MEDIA.tripKhumbu
                          )}
                          alt={card.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <div className="relative z-10 p-5 space-y-2 flex-1">
                      {card.subtitle && (
                        <span className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#2D634E]">
                          {card.subtitle}
                        </span>
                      )}
                      <h2 className="font-display text-lg font-bold text-[#15201B] leading-snug">
                        {card.title}
                      </h2>
                      {card.description && (
                        <p className="text-[14px] text-[#3A4A42] leading-relaxed">
                          {card.description}
                        </p>
                      )}
                    </div>
                  </GlassCard>
                ))}
              </section>
            )}
          </div>

          {/* Right Sticky Travel Information Sub-Navigation Sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-24">
            {navItems.length > 0 && (
              <GlassCard
                variant="sunset"
                hoverLift={false}
                className="rounded-2xl p-4"
              >
                <nav
                  aria-label="Travel Information"
                  data-travel-info-sidebar="true"
                  className="relative z-10 space-y-2"
                >
                  <p className="px-2.5 text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                    Travel Information
                  </p>
                  <div className="space-y-1">
                    {navItems.map((item) => {
                      const active = item.slug === page.slug;
                      return (
                        <Link
                          key={item.slug}
                          href={`/travel-info/${encodeURIComponent(item.slug)}`}
                          className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[13px] transition-colors ${
                            active
                              ? "bg-[#2D634E] text-[#F7FAF7] font-semibold shadow-xs"
                              : "text-[#3A4A42] hover:bg-white/65 hover:text-[#15201B] font-medium"
                          }`}
                        >
                          <span className="truncate">{item.navLabel}</span>
                          <ChevronRight
                            className={`h-3.5 w-3.5 shrink-0 ${
                              active ? "text-[#F7FAF7]" : "text-[#62746A]"
                            }`}
                          />
                        </Link>
                      );
                    })}
                  </div>
                </nav>
              </GlassCard>
            )}

            <GlassCard
              variant="sunset"
              hoverLift={false}
              className="rounded-2xl p-5"
            >
              <div className="relative z-10 space-y-3">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                  <Compass className="h-3.5 w-3.5" />
                  <span>Need Assistance?</span>
                </p>
                <p className="text-[13px] text-[#3A4A42] leading-relaxed">
                  Questions about altitude preparation, packing gear, permits,
                  or visas? Reach our Kathmandu team directly.
                </p>
                <div className="flex flex-col gap-2 pt-1">
                  <Link
                    href="/contact"
                    className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#2D634E] hover:bg-[#214D3C] px-4 py-2.5 text-xs font-semibold text-[#F7FAF7] transition-colors"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>Contact Our Team</span>
                  </Link>
                  <Link
                    href="/destinations"
                    className="inline-flex items-center justify-center gap-1 rounded-full border border-white/85 bg-white/65 px-4 py-2 text-xs font-semibold text-[#15201B] hover:border-[#2D634E]/45 hover:text-[#2D634E] transition-colors"
                  >
                    <span>Browse Treks</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </GlassCard>
          </aside>
        </div>
      </div>
    </div>
  );
}
