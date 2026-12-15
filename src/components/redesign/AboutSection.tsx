"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import GlassCard from "@/components/storefront/GlassCard";
import { REDESIGN_MEDIA, resolveMediaUrl } from "@/lib/media";
import type { HomepageConfigDTO } from "@/lib/types";
import TopographicContours from "./TopographicContours";

const FALLBACK_METRICS = [
  { value: "18+", label: "Years Guiding" },
  { value: "1,200+", label: "Happy Trekkers" },
  { value: "1:3", label: "Guide Ratio" },
  { value: "TAAN · NMA", label: "Certified" },
];

export default function AboutSection({
  config,
}: {
  config: HomepageConfigDTO;
}) {
  if (!config.aboutEnabled) return null;

  const photoSrc = resolveMediaUrl(
    config.aboutMainImage,
    REDESIGN_MEDIA.aboutExpedition
  );
  const rawStats = config.aboutStats ?? [];
  const metrics =
    rawStats.length >= 4
      ? rawStats.slice(0, 4)
      : [...rawStats, ...FALLBACK_METRICS.slice(rawStats.length)].slice(0, 4);

  return (
    <section
      id="about"
      className="relative z-[3] -mt-px w-full overflow-x-clip bg-[#F4E9E0] pt-6 md:pt-10 pb-16 md:pb-20"
    >
      {/* Soft warm rose-alpenglow top wash fading cleanly into #F4E9E0 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-44 z-0 overflow-hidden"
        style={{
          background:
            "radial-gradient(85% 75% at 50% 24%, rgba(222, 134, 112, 0.16) 0%, rgba(244, 233, 224, 0) 78%)",
        }}
      />

      <TopographicContours corners={["bottom-left", "top-right"]} />

      {/* Bridging Reddish-Alpenglow Cloud Spill drifting smoothly over Hero boundary and softly brushing the top ~25-40px of the About Us photo */}
      <div
        aria-hidden="true"
        data-about-cloud-spill
        className="pointer-events-none absolute inset-x-0 -top-14 md:-top-20 z-20 h-[180px] md:h-[225px] overflow-hidden select-none"
        style={{
          maskImage:
            "linear-gradient(to bottom, transparent 0%, black 18%, rgba(0, 0, 0, 0.78) 54%, rgba(0, 0, 0, 0.36) 78%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, black 18%, rgba(0, 0, 0, 0.78) 54%, rgba(0, 0, 0, 0.36) 78%, transparent 100%)",
        }}
      >
        <div
          className="relative h-full w-full blur-[3px]"
          style={{
            maskImage:
              "linear-gradient(to left, black 0%, black 44%, rgba(0, 0, 0, 0.28) 64%, rgba(0, 0, 0, 0.12) 100%)",
            WebkitMaskImage:
              "linear-gradient(to left, black 0%, black 44%, rgba(0, 0, 0, 0.28) 64%, rgba(0, 0, 0, 0.12) 100%)",
          }}
        >
          {/* Wispy Cloud Spill Layer 1: 60s continuous drift */}
          <div
            className="absolute inset-0 opacity-[0.52]"
            style={{
              filter:
                "sepia(0.28) hue-rotate(-18deg) saturate(1.45) brightness(0.96)",
            }}
          >
            <div
              className="cloud-drift-ltr flex h-full w-[200%] will-change-transform"
              style={{ animationDuration: "60s" }}
            >
              {[0, 1, 2, 3].map((tile) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={`spill-a-${tile}`}
                  src={REDESIGN_MEDIA.mist}
                  alt=""
                  loading="eager"
                  className={`h-full w-1/4 shrink-0 -ml-px object-cover object-bottom ${
                    tile % 2 === 1 ? "scale-x-[-1]" : ""
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Wispy Cloud Spill Layer 2: 76s opposite drift, mirrored for organic depth */}
          <div
            className="absolute inset-0 opacity-[0.38]"
            style={{
              filter:
                "sepia(0.28) hue-rotate(-18deg) saturate(1.45) brightness(0.96)",
            }}
          >
            <div
              className="cloud-drift-rtl flex h-full w-[200%] will-change-transform"
              style={{ animationDuration: "76s" }}
            >
              {[0, 1, 2, 3].map((tile) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={`spill-b-${tile}`}
                  src={REDESIGN_MEDIA.mist}
                  alt=""
                  loading="eager"
                  className={`h-full w-1/4 shrink-0 -ml-px object-cover object-bottom ${
                    tile % 2 === 0 ? "scale-x-[-1]" : ""
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="relative mx-auto max-w-[1160px] px-6 lg:px-10">
        <div
          data-reveal-block
          className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-11"
        >
          {/* Left 6 cols (z-30 so eyebrow & heading stay 100% crisp and clear above cloud wisps) */}
          <div className="relative z-30 lg:col-span-6 space-y-4">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.11em] text-[#A8432E]">
              About Us
            </p>

            <h2
              data-reveal-heading
              className="font-display text-[clamp(1.75rem,2.6vw,2.35rem)] font-bold leading-[1.12] tracking-[-0.028em] text-[#211715] [text-wrap:balance]"
            >
              {config.aboutTitle}
            </h2>

            {config.aboutLead && (
              <p className="text-[14.5px] md:text-[15px] leading-[1.68] text-[#4A3C37]">
                {config.aboutLead}
              </p>
            )}

            {config.aboutBody && (
              <p className="text-[14px] md:text-[14.5px] leading-[1.66] text-[#4A3C37]/90">
                {config.aboutBody}
              </p>
            )}

            {/* Centered 4-Column Liquid Glass Stats Bar (single-line TAAN · NMA) */}
            <GlassCard
              variant="sunset"
              hoverLift={false}
              className="rounded-2xl px-4 py-3.5"
            >
              <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#211715]/10">
                {metrics.map((stat, idx) => (
                  <div
                    key={`${stat.label}-${idx}`}
                    className="flex flex-col items-center justify-center text-center py-2 sm:py-0.5 px-2.5 min-w-0"
                  >
                    <div className="font-display text-[17px] lg:text-[19px] font-bold tracking-[-0.02em] text-[#211715] whitespace-nowrap tabular-meta">
                      {stat.value}
                    </div>
                    <div className="mt-0.5 text-[11px] font-medium text-[#78655E] whitespace-nowrap">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>

            <div className="pt-1">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-full bg-[#A8432E] px-5 py-2.5 text-[13px] font-semibold text-[#F5EDE4] shadow-[0_8px_20px_-6px_rgba(168,67,46,0.45)] hover:bg-[#8C3422] transition-colors"
              >
                <span>
                  {(config.aboutCtaLabel || "About Us").replace(/\s*→\s*$/, "")}
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </Link>
            </div>
          </div>

          {/* Right 6 cols (z-10 so z-20 wispy clouds gently brush upper ~25-40px of photo) */}
          <div className="relative z-10 lg:col-span-6">
            <div className="group relative overflow-hidden rounded-2xl border border-white/75 bg-[#EADAD0] aspect-[16/11] shadow-[0_18px_42px_-16px_rgba(45,24,18,0.18)]">
              <div data-photo-settle className="h-full w-full will-change-transform">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photoSrc}
                  alt={config.aboutTitle || "Expedition team on Himalayan ridge"}
                  loading="lazy"
                  className="h-full w-full object-cover grayscale sepia-[0.14] contrast-[1.04] transition-all duration-700 group-hover:scale-[1.03] group-hover:grayscale-0 group-hover:sepia-0"
                />
              </div>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#211715]/16 via-transparent to-transparent" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
