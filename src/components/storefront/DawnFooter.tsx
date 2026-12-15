"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { trackNewsletterSignup } from "@/lib/analytics";
import { REDESIGN_MEDIA, resolveMediaUrl } from "@/lib/media";
import type { HomepageConfigDTO, SiteSettingDTO } from "@/lib/types";
import { useStorefrontPreferences } from "@/components/redesign/StorefrontPreferencesProvider";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function DawnFooter({
  homepageConfig,
  settings,
}: {
  homepageConfig: HomepageConfigDTO;
  settings: SiteSettingDTO;
}) {
  const footerRef = useRef<HTMLElement | null>(null);
  const outerGlowRef = useRef<HTMLDivElement | null>(null);
  const innerRimRef = useRef<HTMLDivElement | null>(null);

  const { t } = useStorefrontPreferences();
  const footer = homepageConfig.footerConfig;
  const brandName = homepageConfig.brandShortName || settings.siteName;
  const socialLinks = [
    settings.instagramUrl
      ? { label: "Instagram", href: settings.instagramUrl }
      : null,
    settings.facebookUrl
      ? { label: "Facebook", href: settings.facebookUrl }
      : null,
    settings.youtubeUrl
      ? { label: "YouTube", href: settings.youtubeUrl }
      : null,
    settings.tripadvisorUrl
      ? { label: "TripAdvisor", href: settings.tripadvisorUrl }
      : null,
  ].filter((item): item is { label: string; href: string } => Boolean(item));
  const silhouetteSrc = resolveMediaUrl(
    footer.backgroundImage,
    REDESIGN_MEDIA.footerMountains
  );
  const copyrightText =
    footer.copyrightText?.trim() ||
    `© ${new Date().getFullYear()} ${brandName}. All rights reserved.`;

  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useGSAP(
    () => {
      const el = footerRef.current;
      if (!el) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top 92%",
            end: "bottom bottom",
            scrub: 1,
          },
        });

        tl.fromTo(
          outerGlowRef.current,
          { opacity: 0.3, scaleY: 0.78, yPercent: 16 },
          { opacity: 1, scaleY: 1.08, yPercent: 0, ease: "none", duration: 1 },
          0
        );
        tl.fromTo(
          innerRimRef.current,
          { opacity: 0.2, yPercent: 22 },
          { opacity: 0.96, yPercent: 0, ease: "none", duration: 1 },
          0
        );
      });

      return () => mm.revert();
    },
    { scope: footerRef }
  );

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          source: "dawn-footer",
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setErrorMsg(json.error || "Unable to subscribe right now.");
        return;
      }
      trackNewsletterSignup("dawn-footer");
      setSubscribed(true);
      setEmail("");
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <footer
      ref={footerRef}
      data-theme-band="dusk"
      className="relative z-[2] -mt-px overflow-x-clip bg-[#111C18] text-[#F1F5F2]"
    >
      {/* Top Mountain Ridge Horizon Transition — sits ABOVE the footer header, blending seamlessly from page canvas into #111C18 */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative w-full overflow-hidden bg-[#ECF0EB] pt-10 sm:pt-14"
      >
        {/* Subtle atmospheric alpine-dawn sky tint starting 100% transparent at top (zero seam) */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(236, 240, 235, 0) 0%, rgba(196, 218, 206, 0.36) 54%, rgba(45, 99, 78, 0.22) 82%, rgba(17, 28, 24, 0.92) 100%)",
          }}
        />

        {/* Scroll-Linked Broad Alpine Sage-Emerald Horizon Glow rising behind the mountain peaks */}
        <div
          ref={outerGlowRef}
          className="absolute inset-x-0 bottom-0 h-[320px] sm:h-[400px] origin-bottom will-change-transform"
          style={{
            background:
              "radial-gradient(66% 64% at 52% 94%, rgba(136, 191, 161, 0.48) 0%, rgba(45, 99, 78, 0.24) 44%, rgba(17, 28, 24, 0) 76%)",
            maskImage:
              "linear-gradient(to bottom, transparent 0%, black 34%, black 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0%, black 34%, black 100%)",
          }}
        />

        {/* Scroll-Linked Inner Soft Mist-Sage Rim behind the saddle */}
        <div
          ref={innerRimRef}
          className="absolute inset-x-0 bottom-0 h-[230px] sm:h-[290px] origin-bottom will-change-transform"
          style={{
            background:
              "radial-gradient(42% 58% at 50% 98%, rgba(172, 218, 192, 0.5) 0%, rgba(45, 99, 78, 0.18) 52%, rgba(17, 28, 24, 0) 78%)",
            maskImage:
              "linear-gradient(to bottom, transparent 0%, black 34%, black 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0%, black 34%, black 100%)",
          }}
        />

        {/* Full-Width Himalayan Mountain Ridge — uncropped peaks, crisp pine-slate tone dissolved into #111C18 */}
        <div className="relative z-10 w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={silhouetteSrc}
            alt=""
            className="block w-full h-[185px] sm:h-[245px] md:h-[300px] lg:h-[345px] object-cover object-top select-none"
            style={{
              filter:
                "brightness(0.76) contrast(1.06) saturate(0.84)",
            }}
          />

          {/* Smooth Multi-Stop Alpine Dusk Dissolve blending the lower mountain flanks directly into the footer */}
          <div
            className="absolute inset-x-0 bottom-0 h-[84%]"
            style={{
              background:
                "linear-gradient(180deg, rgba(17, 28, 24, 0) 0%, rgba(22, 38, 32, 0.24) 28%, rgba(19, 32, 27, 0.64) 56%, rgba(17, 28, 24, 0.92) 82%, #111C18 100%)",
            }}
          />
        </div>
      </div>

      {/* Main Deep Alpine Spruce Dusk Footer Body */}
      <div className="relative z-20 -mt-1 bg-[#111C18]">
        {/* Soft lingering alpine glow right behind the footer header (strictly inside #111C18, zero ridge clip) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-56"
          style={{
            background:
              "radial-gradient(56% 78% at 50% 0%, rgba(45, 99, 78, 0.16) 0%, rgba(17, 28, 24, 0) 76%)",
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1160px] px-6 lg:px-10 -mt-14 sm:-mt-20 md:-mt-24 pt-2 pb-14 sm:pb-16 space-y-11">
          {/* Centered Footer Header CTA — nestled smoothly into the blended mountain base */}
          <div className="flex flex-col items-center text-center space-y-4 border-b border-white/10 pb-10">
            <h2 className="font-display text-[clamp(1.75rem,2.6vw,2.35rem)] font-bold leading-[1.12] tracking-[-0.028em] text-[#F1F5F2] max-w-xl drop-shadow-[0_2px_18px_rgba(17,28,24,0.75)]">
              {footer.ctaTitle || "Ready for the next adventure?"}
            </h2>
            {footer.ctaSubtitle && (
              <p className="text-[14px] leading-[1.65] text-[#B5C4BC] max-w-lg">
                {footer.ctaSubtitle}
              </p>
            )}
            <div className="pt-0.5">
              <Link
                href={footer.ctaHref || "/contact"}
                className="glass-dusk inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-semibold text-[#F1F5F2] hover:border-[#88BFA1]/60 hover:bg-white/14 hover:text-[#88BFA1] transition-all"
              >
                <span>
                  {(footer.ctaLabel || "Start Planning").replace(/\s*→\s*$/, "")}
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-[#88BFA1]" />
              </Link>
            </div>
          </div>

          {/* 4-Column Row: 3 Link Columns + Subscribe */}
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-12">
            <div className="lg:col-span-7 grid gap-8 sm:grid-cols-3">
              {footer.columns.map((col, idx) => (
                <div key={`${col.title}-${idx}`} className="space-y-3">
                  <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.11em] text-[#88BFA1]">
                    {col.title}
                  </h3>
                  <ul className="space-y-2">
                    {col.links.map((lnk, lIdx) => (
                      <li key={`${lnk.href}-${lIdx}`}>
                        <Link
                          href={lnk.href}
                          className="text-[13.5px] text-[#B5C4BC] hover:text-[#F1F5F2] transition-colors"
                        >
                          {lnk.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="lg:col-span-5 space-y-4">
              {footer.showNewsletter && (
                <div className="glass-dusk !bg-[#111C18]/72 space-y-2.5 rounded-2xl p-4 sm:p-5">
                  <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.11em] text-[#88BFA1]">
                    {t("form.subscribe", "Subscribe")}
                  </p>
                  <p className="text-[12.5px] leading-relaxed text-[#B5C4BC]">
                    Stay updated on seasonal trail dispatches.
                  </p>
                  {subscribed ? (
                    <div className="inline-flex items-center gap-2 rounded-xl border border-[#88BFA1]/40 bg-white/10 px-3.5 py-2 text-xs text-[#F1F5F2]">
                      <Check className="h-3.5 w-3.5 text-[#88BFA1]" />
                      <span>Subscribed to mountain dispatches.</span>
                    </div>
                  ) : (
                    <form onSubmit={handleSubscribe} className="flex gap-2">
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t("form.email", "Enter your email")}
                        aria-label="Email address for expedition updates"
                        className="flex-1 min-w-0 rounded-xl border border-white/18 bg-white/8 px-3 py-2 text-[13px] text-[#F1F5F2] placeholder:text-[#B5C4BC]/60 focus:border-[#88BFA1] focus:outline-none backdrop-blur-md"
                      />
                      <button
                        type="submit"
                        disabled={submitting}
                        aria-label="Subscribe to newsletter"
                        className="inline-flex items-center justify-center rounded-xl bg-[#2D634E] px-3.5 py-2 text-xs font-semibold text-[#F1F5F2] hover:bg-[#214D3C] transition-colors cursor-pointer disabled:opacity-60 shrink-0"
                      >
                        {submitting ? (
                          "..."
                        ) : (
                          <ArrowRight className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </form>
                  )}
                  {errorMsg && (
                    <p className="text-xs text-rose-300">{errorMsg}</p>
                  )}
                </div>
              )}

              <div className="space-y-2 text-[11.5px] text-[#B5C4BC]/75">
                <div className="font-display text-[13px] font-bold text-[#F1F5F2]">
                  {brandName}
                </div>
                {footer.brandSummary && (
                  <p className="text-[12px] leading-relaxed text-[#B5C4BC]/80 max-w-md">
                    {footer.brandSummary}
                  </p>
                )}
                <div className="flex flex-wrap gap-x-3.5 gap-y-1 tabular-meta text-[#B5C4BC]/65">
                  <span>{settings.officeAddress}</span>
                  <span>{settings.contactEmail}</span>
                  <span>{settings.contactPhone}</span>
                </div>
                {socialLinks.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {socialLinks.map((soc) => (
                      <a
                        key={soc.label}
                        href={soc.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full border border-white/15 bg-white/6 px-2.5 py-1 text-[11px] font-medium text-[#B5C4BC] hover:border-[#88BFA1]/55 hover:text-[#F1F5F2] transition-colors"
                      >
                        {soc.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Hairline & Coordinates */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-white/10 pt-5 text-[11px] text-[#B5C4BC]/70">
            <span>{copyrightText}</span>
            {footer.coordinatesText && (
              <span className="font-sans text-[11px] font-medium tracking-[0.04em] text-[#B5C4BC]/70 tabular-meta">
                {footer.coordinatesText}
              </span>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
