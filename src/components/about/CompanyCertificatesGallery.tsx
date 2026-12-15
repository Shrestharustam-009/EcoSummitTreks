"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  ChevronLeft,
  ChevronRight,
  Expand,
  ExternalLink,
  X,
} from "lucide-react";
import TopographicContours from "@/components/redesign/TopographicContours";
import GlassCard from "@/components/storefront/GlassCard";
import { REDESIGN_MEDIA, resolveMediaUrl } from "@/lib/media";
import type { CompanyCertificateDTO } from "@/lib/types";

export function CompanyCertificatesGallery({
  certificates,
  pageMeta,
}: {
  certificates: CompanyCertificateDTO[];
  pageMeta?: {
    navLabel?: string | null;
    eyebrow?: string | null;
    title?: string | null;
    subtitle?: string | null;
  };
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveIndex(null);
      } else if (e.key === "ArrowLeft" && certificates.length > 1) {
        setActiveIndex(
          (prev) =>
            ((prev ?? 0) - 1 + certificates.length) % certificates.length
        );
      } else if (e.key === "ArrowRight" && certificates.length > 1) {
        setActiveIndex((prev) => ((prev ?? 0) + 1) % certificates.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, certificates.length]);

  const activeCert =
    activeIndex !== null ? certificates[activeIndex] ?? null : null;

  return (
    <div className="relative overflow-x-clip">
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
              href="/about"
              className="hover:text-[#2D634E] transition-colors"
            >
              Company
            </Link>
            <span className="opacity-45">/</span>
            <span className="text-[#2D634E] font-semibold">
              {pageMeta?.navLabel?.trim() || "Legal Documents"}
            </span>
          </nav>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                {pageMeta?.eyebrow?.trim() ||
                  "Official Registration & Compliance"}
              </p>
              <h1 className="font-display text-[clamp(2rem,3.6vw,2.9rem)] font-bold text-[#15201B] tracking-[-0.03em] leading-[1.08]">
                {pageMeta?.title?.trim() ||
                  "Company Details & Official Certificates"}
              </h1>
              <p className="text-[14.5px] sm:text-[15px] text-[#3A4A42] leading-[1.68]">
                {pageMeta?.subtitle?.trim() ||
                  "Official Government of Nepal PAN certificate, company registration papers, and licensed trekking accreditations."}
              </p>
            </div>

            <div className="glass-sunset tabular-meta inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-[#15201B] shrink-0">
              <Award className="h-3.5 w-3.5 text-[#2D634E] shrink-0" />
              <span>
                {certificates.length}{" "}
                {certificates.length === 1
                  ? "Verified Document"
                  : "Verified Documents"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Certificates Display Grid */}
      <section
        id="certificates"
        data-company-certificates="true"
        className="relative z-10 mx-auto max-w-[1160px] px-6 lg:px-10 py-10 pb-20 scroll-mt-32"
      >
        {certificates.length === 0 ? (
          <GlassCard
            variant="sunset"
            hoverLift={false}
            className="max-w-xl mx-auto rounded-3xl p-10 text-center"
          >
            <div className="relative z-10 space-y-3">
              <div className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-[#2D634E]/12 text-[#2D634E]">
                <Award className="h-5 w-5" />
              </div>
              <h2 className="font-display text-xl font-bold text-[#15201B]">
                No Certificates Published Yet
              </h2>
              <p className="text-sm text-[#3A4A42] leading-relaxed max-w-md mx-auto">
                Company registration documents, PAN/VAT certificates, and
                official trekking licenses uploaded from the Admin Company
                Portal will appear here automatically.
              </p>
            </div>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {certificates.map((cert, idx) => {
              const certImg = resolveMediaUrl(
                cert.imageUrl,
                REDESIGN_MEDIA.aboutExpedition
              );
              return (
                <GlassCard
                  key={cert.id}
                  as="article"
                  variant="sunset"
                  data-certificate-card="true"
                  className="group rounded-2xl flex flex-col justify-between"
                >
                  <div className="relative z-10">
                    <button
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Inspect ${cert.title}`}
                      className="relative block aspect-[4/3] w-full bg-white/55 border-b border-white/75 p-4 overflow-hidden cursor-pointer focus:outline-none"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={certImg}
                        alt={cert.title}
                        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-[#162620]/85 hover:bg-[#2D634E] px-3 py-1 text-[11px] font-semibold text-[#F1F5F2] shadow-sm transition-colors backdrop-blur-md">
                        <Expand className="h-3 w-3" />
                        <span>Inspect</span>
                      </span>
                    </button>

                    <div className="p-5 space-y-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#2D634E]">
                        {cert.certificateType}
                      </span>
                      <h2 className="font-display text-lg font-bold text-[#15201B] leading-snug">
                        {cert.title}
                      </h2>
                      {(cert.issuer || cert.registrationNo) && (
                        <p className="tabular-meta text-xs font-medium text-[#62746A] leading-snug">
                          {[cert.issuer, cert.registrationNo]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}
                      {cert.description && (
                        <p className="text-[13.5px] text-[#3A4A42] leading-relaxed pt-0.5">
                          {cert.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="relative z-10 border-t border-[#15201B]/8 px-5 py-3 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2D634E] hover:text-[#214D3C] transition-colors cursor-pointer"
                    >
                      <Expand className="h-3.5 w-3.5" />
                      <span>Inspect Document</span>
                    </button>
                    <a
                      href={certImg}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#62746A] hover:text-[#2D634E] transition-colors"
                    >
                      <span>Original</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        )}
      </section>

      {/* Fullscreen Dusk Lightbox */}
      {activeCert && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeCert.title}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#111C18]/95 p-4 sm:p-6 backdrop-blur-xl"
          onClick={() => setActiveIndex(null)}
        >
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            aria-label="Close certificate lightbox"
            className="absolute right-5 top-5 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-[#2D634E] hover:border-[#2D634E] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          {certificates.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex(
                    (prev) =>
                      ((prev ?? 0) - 1 + certificates.length) %
                      certificates.length
                  );
                }}
                aria-label="Previous certificate"
                className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-[#2D634E] hover:border-[#2D634E] transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex(
                    (prev) => ((prev ?? 0) + 1) % certificates.length
                  );
                }}
                aria-label="Next certificate"
                className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-[#2D634E] hover:border-[#2D634E] transition-colors cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div
            className="max-w-5xl w-full flex flex-col items-center space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="rounded-2xl bg-white p-2 sm:p-3 shadow-2xl max-h-[78vh] flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolveMediaUrl(
                  activeCert.imageUrl,
                  REDESIGN_MEDIA.aboutExpedition
                )}
                alt={activeCert.title}
                className="max-h-[74vh] w-auto max-w-full object-contain"
              />
            </div>

            <div className="text-center space-y-1 max-w-2xl">
              <p className="tabular-meta text-xs font-semibold text-[#88BFA1]">
                {(activeIndex ?? 0) + 1} / {certificates.length} ·{" "}
                {activeCert.certificateType}
              </p>
              <h3 className="font-display text-lg font-bold text-[#F1F5F2]">
                {activeCert.title}
              </h3>
              {(activeCert.issuer || activeCert.registrationNo) && (
                <p className="text-xs text-[#B5C4BC]">
                  {[activeCert.issuer, activeCert.registrationNo]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
              <a
                href={resolveMediaUrl(
                  activeCert.imageUrl,
                  REDESIGN_MEDIA.aboutExpedition
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#88BFA1] hover:underline pt-1"
              >
                <span>Open Original Image</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
