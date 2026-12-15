"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import GlassCard from "@/components/storefront/GlassCard";
import { REDESIGN_MEDIA, resolveMediaUrl } from "@/lib/media";
import type { GoodwillConfigDTO } from "@/lib/types";
import TopographicContours from "./TopographicContours";
import { cleanEyebrow } from "./types";

const FALLBACK_IMAGES = [
  {
    url: REDESIGN_MEDIA.aboutExpedition,
    caption: "Himalayan community support",
  },
  {
    url: REDESIGN_MEDIA.tripKhumbu,
    caption: "Dawn light across Khumbu valleys",
  },
  {
    url: REDESIGN_MEDIA.tripManaslu,
    caption: "Trail conservation efforts",
  },
];

export default function GoodwillSection({
  config,
}: {
  config: GoodwillConfigDTO;
}) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const gallery = useMemo(() => {
    const items =
      config.images && config.images.length > 0
        ? config.images
        : FALLBACK_IMAGES;
    return items.map((img, i) => ({
      url: resolveMediaUrl(
        img.url,
        FALLBACK_IMAGES[i % FALLBACK_IMAGES.length].url
      ),
      caption: img.caption || "",
    }));
  }, [config.images]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowLeft") {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + gallery.length) % gallery.length
        );
      }
      if (e.key === "ArrowRight") {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % gallery.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, gallery.length]);

  if (!config.enabled) return null;

  const featureImg = gallery[0];
  const restImgs = gallery.slice(1);

  return (
    <section
      id="goodwill"
      className="relative z-[2] w-full overflow-hidden border-t border-[#15201B]/8 bg-gradient-to-b from-[#DFE8DF] via-[#DFE8DF] via-78% to-[#ECF0EB] py-14 md:py-20"
    >
      <TopographicContours corners={["top-right", "bottom-left"]} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-24 bg-gradient-to-b from-transparent to-[#ECF0EB]"
      />

      <div className="relative z-10 mx-auto max-w-[1160px] px-6 lg:px-10">
        <div
          data-reveal-block
          className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-11"
        >
          {/* Left 5 cols: Story, Compact Frosted Highlight Pills & Burnt-Crimson CTA */}
          <div className="lg:col-span-5 space-y-4">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
              {cleanEyebrow(config.eyebrow, "Goodwill")}
            </p>

            <h2
              data-reveal-heading
              className="font-display text-[clamp(1.75rem,2.6vw,2.35rem)] font-bold leading-[1.12] tracking-[-0.028em] text-[#15201B] [text-wrap:balance]"
            >
              {config.title || "Giving Back to the Himalaya"}
            </h2>

            {config.lead && (
              <p className="text-[14.5px] md:text-[15px] leading-[1.68] text-[#3A4A42]">
                {config.lead}
              </p>
            )}

            {config.body && (
              <p className="text-[14px] md:text-[14.5px] leading-[1.66] text-[#3A4A42]/90">
                {config.body}
              </p>
            )}

            {config.highlights.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-0.5">
                {config.highlights.map((item, idx) => (
                  <GlassCard
                    key={`${item}-${idx}`}
                    variant="sunset"
                    hoverLift={false}
                    className="rounded-lg px-3 py-1.5"
                  >
                    <span className="relative z-10 text-[11.5px] font-semibold text-[#15201B] whitespace-nowrap">
                      {item}
                    </span>
                  </GlassCard>
                ))}
              </div>
            )}

            {config.ctaLabel && (
              <div className="pt-1">
                <Link
                  href={config.ctaHref || "/company/responsible-travel"}
                  className="inline-flex items-center gap-2 rounded-full bg-[#2D634E] px-5 py-2.5 text-[13px] font-semibold text-[#F1F5F2] shadow-[0_8px_20px_-6px_rgba(45, 99, 78,0.45)] hover:bg-[#214D3C] transition-colors"
                >
                  <span>{config.ctaLabel.replace(/\s*→\s*$/, "")}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </Link>
              </div>
            )}
          </div>

          {/* Right 7 cols: Compact 3-Photo Documentary Mosaic */}
          <div className="lg:col-span-7">
            <div
              className={`grid gap-3.5 ${
                restImgs.length > 0 ? "sm:grid-cols-12" : "grid-cols-1"
              }`}
            >
              {featureImg && (
                <button
                  type="button"
                  onClick={() => setLightboxIdx(0)}
                  className={`group relative overflow-hidden rounded-2xl border border-white/75 bg-[#162620] text-left cursor-pointer shadow-[0_16px_36px_-14px_rgba(18, 36, 28,0.2)] transition-all duration-300 hover:-translate-y-0.5 ${
                    restImgs.length > 0
                      ? "sm:col-span-7 h-[270px] sm:h-[310px]"
                      : "h-[300px]"
                  }`}
                >
                  <div
                    data-photo-settle
                    className="h-full w-full will-change-transform"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={featureImg.url}
                      alt={featureImg.caption || "Himalayan community goodwill"}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#15201B]/48 via-transparent to-transparent" />
                  {featureImg.caption && (
                    <span className="glass-sunset absolute left-3 right-3 bottom-3 rounded-lg px-3 py-1.5 text-[11px] font-medium text-[#15201B] line-clamp-1">
                      {featureImg.caption}
                    </span>
                  )}
                </button>
              )}

              {restImgs.length > 0 && (
                <div
                  className={`sm:col-span-5 grid gap-3.5 ${
                    restImgs.length > 2
                      ? "grid-cols-2 sm:grid-cols-1"
                      : "grid-cols-1"
                  }`}
                >
                  {restImgs.map((img, idx) => {
                    const globalIndex = idx + 1;
                    return (
                      <button
                        key={`${img.url}-${globalIndex}`}
                        type="button"
                        onClick={() => setLightboxIdx(globalIndex)}
                        className="group relative overflow-hidden rounded-2xl border border-white/75 bg-[#162620] text-left h-[148px] cursor-pointer shadow-[0_12px_30px_-12px_rgba(18, 36, 28,0.18)] transition-all duration-300 hover:-translate-y-0.5"
                      >
                        <div
                          data-photo-settle
                          className="h-full w-full will-change-transform"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={img.url}
                            alt={
                              img.caption ||
                              `Goodwill documentary photo ${globalIndex + 1}`
                            }
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                          />
                        </div>
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#15201B]/48 via-transparent to-transparent" />
                        {img.caption && (
                          <span className="glass-sunset absolute left-2.5 right-2.5 bottom-2.5 rounded-lg px-2.5 py-1 text-[10.5px] font-medium text-[#15201B] line-clamp-1">
                            {img.caption}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Dusk Glass Lightbox Modal */}
      {lightboxIdx !== null && gallery[lightboxIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Goodwill gallery lightbox"
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111C18]/92 p-4 sm:p-8 backdrop-blur-xl text-[#F1F5F2]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="tabular-meta text-xs font-semibold uppercase tracking-[0.10em] text-[#88BFA1]">
                {lightboxIdx + 1} / {gallery.length}
              </span>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close lightbox"
                className="glass-dusk flex h-9 w-9 items-center justify-center rounded-full text-[#F1F5F2] hover:border-[#88BFA1] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/16 bg-[#111C18] max-h-[75vh]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={gallery[lightboxIdx].url}
                alt={gallery[lightboxIdx].caption || "Goodwill photograph"}
                className="mx-auto max-h-[75vh] w-full object-contain"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-medium text-[#F1F5F2]/85">
                {gallery[lightboxIdx].caption || "Himalayan Mountain Goodwill"}
              </p>
              {gallery.length > 1 && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx(
                        (lightboxIdx - 1 + gallery.length) % gallery.length
                      )
                    }
                    aria-label="Previous photograph"
                    className="glass-dusk flex h-9 w-9 items-center justify-center rounded-full text-[#F1F5F2] hover:border-[#88BFA1] cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((lightboxIdx + 1) % gallery.length)
                    }
                    aria-label="Next photograph"
                    className="glass-dusk flex h-9 w-9 items-center justify-center rounded-full text-[#F1F5F2] hover:border-[#88BFA1] cursor-pointer"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
