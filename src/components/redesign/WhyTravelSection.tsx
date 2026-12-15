"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import GlassCard from "@/components/storefront/GlassCard";
import { REDESIGN_MEDIA, resolveMediaUrl } from "@/lib/media";
import type { WhyTravelConfigDTO } from "@/lib/types";
import { cleanEyebrow } from "./types";

export default function WhyTravelSection({
  config,
  brandName,
}: {
  config: WhyTravelConfigDTO;
  brandName: string;
}) {
  if (!config.enabled) return null;

  const heading = config.title?.trim() || `Why Travel with ${brandName}`;
  const imageSrc = resolveMediaUrl(config.image, REDESIGN_MEDIA.tripAnnapurna);

  return (
    <section
      id="why-travel"
      className="relative z-[2] w-full overflow-hidden bg-[#E8EFE7] pt-14 md:pt-20 pb-10 md:pb-14"
    >
      <div className="relative z-10 mx-auto max-w-[1160px] px-6 lg:px-10">
        <div
          data-reveal-block
          className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-11"
        >
          {/* Left 6 cols */}
          <div className="lg:col-span-6 space-y-4">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
              {cleanEyebrow(config.eyebrow, "Why Travel With Us")}
            </p>

            <h2
              data-reveal-heading
              className="font-display text-[clamp(1.75rem,2.6vw,2.35rem)] font-bold leading-[1.12] tracking-[-0.028em] text-[#15201B] [text-wrap:balance]"
            >
              {heading}
            </h2>

            {config.subtitle && (
              <p className="text-[14.5px] md:text-[15px] leading-[1.68] text-[#3A4A42]">
                {config.subtitle}
              </p>
            )}

            {config.body && (
              <p className="text-[14px] md:text-[14.5px] leading-[1.66] text-[#3A4A42]/90">
                {config.body}
              </p>
            )}

            {/* Compact Frosted Liquid Glass Highlight Strips */}
            {config.highlights.length > 0 && (
              <div className="space-y-2.5 pt-1">
                {config.highlights.slice(0, 6).map((item, idx) => {
                  const parts = item.split(/\s*[—–-]\s+/, 2);
                  const hasDetail = parts.length === 2;
                  return (
                    <GlassCard
                      key={`${item}-${idx}`}
                      variant="sunset"
                      className="rounded-xl px-4 py-3.5"
                    >
                      <div className="relative z-10 flex items-start gap-3">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2D634E]" />
                        <div className="space-y-0.5 min-w-0">
                          <div className="font-display text-[14px] md:text-[14.5px] font-bold tracking-[-0.015em] text-[#15201B]">
                            {hasDetail ? parts[0] : item}
                          </div>
                          {hasDetail && (
                            <p className="text-[12.5px] leading-[1.55] text-[#62746A]">
                              {parts[1]}
                            </p>
                          )}
                        </div>
                      </div>
                    </GlassCard>
                  );
                })}
              </div>
            )}

            {config.ctaLabel && (
              <div className="pt-1">
                <Link
                  href={config.ctaHref || "/about"}
                  className="glass-sunset inline-flex items-center gap-2 rounded-full px-5 py-2 text-[13px] font-semibold text-[#15201B] hover:bg-white/85 hover:text-[#2D634E] transition-colors"
                >
                  <span>{config.ctaLabel.replace(/\s*→\s*$/, "")}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#2D634E] shrink-0" />
                </Link>
              </div>
            )}
          </div>

          {/* Right 6 cols: Sunlit guide photo aligned cleanly with highlight strips */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-white/75 bg-[#E6D6C9] aspect-[16/10] shadow-[0_18px_42px_-16px_rgba(18, 36, 28,0.2)]">
              <div data-photo-settle className="h-full w-full will-change-transform">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageSrc}
                  alt={heading}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
