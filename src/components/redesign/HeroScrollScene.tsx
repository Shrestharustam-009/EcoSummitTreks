"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { REDESIGN_MEDIA } from "@/lib/media";
import { cleanEyebrow } from "./types";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function HeroScrollScene({
  eyebrow,
  headline,
  subtitle,
  brandName,
}: {
  eyebrow?: string | null;
  headline?: string | null;
  subtitle?: string | null;
  brandName: string;
}) {
  const containerRef = useRef<HTMLElement | null>(null);
  const sunsetSkyRef = useRef<HTMLDivElement | null>(null);
  const sunWrapperRef = useRef<HTMLDivElement | null>(null);
  const sunIdleCoronaRef = useRef<HTMLDivElement | null>(null);
  const sunDayBloomRef = useRef<HTMLDivElement | null>(null);
  const sunSunsetBloomRef = useRef<HTMLDivElement | null>(null);
  const sunSunsetCoreRef = useRef<HTMLDivElement | null>(null);
  const sunRaysRef = useRef<HTMLDivElement | null>(null);
  const mountainRef = useRef<HTMLDivElement | null>(null);
  const birdsRef = useRef<HTMLDivElement | null>(null);
  const birdsIdleRef = useRef<HTMLDivElement | null>(null);
  const mistARef = useRef<HTMLDivElement | null>(null);
  const mistBRef = useRef<HTMLDivElement | null>(null);
  const mistTintRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLDivElement | null>(null);

  const resolvedEyebrow = cleanEyebrow(
    eyebrow,
    "Curated Himalayan & Alpine Treks"
  );
  const resolvedHeadline = headline?.trim() || "Walk Above the Clouds";
  const resolvedSubtitle =
    subtitle?.trim() ||
    "Handcrafted small-group treks led by certified mountain guides.";

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (birdsIdleRef.current) {
          gsap.to(birdsIdleRef.current, {
            y: 4,
            x: -3,
            rotation: -1,
            duration: 5.2,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          });
        }

        if (sunIdleCoronaRef.current) {
          gsap.to(sunIdleCoronaRef.current, {
            scale: 1.045,
            opacity: 0.94,
            duration: 5.8,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          });
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: container,
            start: "top top",
            end: "+=90%",
            pin: true,
            scrub: 1,
            anticipatePin: 1,
          },
        });

        // 1. Crossfade warm late-afternoon sky -> deep sunset alpenglow sky
        tl.fromTo(
          sunsetSkyRef.current,
          { opacity: 0 },
          { opacity: 1, ease: "none", duration: 0.92 },
          0
        );

        // 2. Arc sun from high open sky gap (top 19%, left 47%) -> ~40% behind central valley saddle
        tl.fromTo(
          sunWrapperRef.current,
          { xPercent: 0, y: 0, scale: 1 },
          {
            xPercent: 26,
            y: "32vh",
            scale: 1.03,
            ease: "none",
            duration: 0.94,
          },
          0
        );

        // Intensify atmospheric scattering from crisp high-altitude gold -> rich molten sunset alpenglow
        tl.fromTo(
          sunDayBloomRef.current,
          { opacity: 0.85 },
          { opacity: 0.18, ease: "none", duration: 0.92 },
          0
        );
        tl.fromTo(
          sunSunsetBloomRef.current,
          { opacity: 0.08, scale: 0.94 },
          { opacity: 1, scale: 1.12, ease: "none", duration: 0.92 },
          0
        );
        tl.fromTo(
          sunSunsetCoreRef.current,
          { opacity: 0 },
          { opacity: 0.9, ease: "none", duration: 0.92 },
          0
        );
        tl.fromTo(
          sunRaysRef.current,
          { opacity: 0.36, rotation: 0 },
          { opacity: 0.56, rotation: 10, ease: "none", duration: 0.94 },
          0
        );

        // 3. Ultra-subtle mountain parallax so the full right peak stays framed behind the navbar edge
        tl.fromTo(
          mountainRef.current,
          { yPercent: 0 },
          { yPercent: -3, ease: "none", duration: 1 },
          0
        );

        // 4. Birds glide gently near upper-right peak
        tl.fromTo(
          birdsRef.current,
          { xPercent: 0, yPercent: 0 },
          { xPercent: -9, yPercent: 12, ease: "none", duration: 1 },
          0
        );

        // 5. Subtle opposing horizontal cloud parallax (±3%) + deepening reddish alpenglow tint as sun sets
        tl.fromTo(
          mistARef.current,
          { xPercent: -3 },
          { xPercent: 3, ease: "none", duration: 1 },
          0
        );
        tl.fromTo(
          mistBRef.current,
          { xPercent: 3 },
          { xPercent: -3, ease: "none", duration: 1 },
          0
        );
        tl.fromTo(
          mistTintRef.current,
          { opacity: 0.35 },
          { opacity: 1, ease: "none", duration: 0.92 },
          0
        );

        // 6. Gentle hero text lift while retaining crisp contrast
        tl.fromTo(
          textRef.current,
          { y: 0, opacity: 1 },
          { y: -12, opacity: 0.9, ease: "none", duration: 0.9 },
          0
        );
      });

      return () => mm.revert();
    },
    { scope: containerRef }
  );

  return (
    <section
      ref={containerRef}
      id="hero"
      aria-label={`${brandName} Hero`}
      className="relative z-[2] h-[100dvh] w-full overflow-hidden bg-[#F4E9E0] select-none"
    >
      {/* z-0: Base Sky (Scroll 0% Rich, warm late-afternoon Himalayan sky) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "linear-gradient(180deg, #4B5D77 0%, #7C8799 42%, #C9A690 76%, #E2B89A 100%)",
        }}
      />

      {/* z-[1]: Sunset Crossfade Sky (Opacity 0 -> 1 Deep Sunset Alpenglow matching mockup) */}
      <div
        ref={sunsetSkyRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] opacity-0 will-change-[opacity]"
        style={{
          background:
            "linear-gradient(180deg, #473E54 0%, #8E5650 40%, #DC8859 74%, #F2B27A 100%)",
        }}
      />

      {/* z-[15]: Photorealistic High-Altitude Optical Sun + Layered Mie Scattering Corona (behind mountain) */}
      <div
        ref={sunWrapperRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-[52%] sm:left-[48%] md:left-[47%] top-[16%] md:top-[19%] z-[15] flex h-[88px] w-[88px] md:h-[112px] md:w-[112px] items-center justify-center will-change-transform"
      >
        {/* Layer 1A: Wide High-Altitude Champagne-Gold Afternoon Mie Scatter */}
        <div
          ref={sunDayBloomRef}
          className="pointer-events-none absolute h-[460px] w-[460px] md:h-[640px] md:w-[640px] opacity-85 will-change-[opacity]"
          style={{
            mixBlendMode: "screen",
            background:
              "radial-gradient(circle closest-side, rgba(255, 246, 224, 0.58) 0%, rgba(255, 226, 178, 0.34) 24%, rgba(255, 202, 146, 0.14) 50%, rgba(242, 182, 134, 0.04) 74%, rgba(242, 182, 134, 0) 100%)",
          }}
        />

        {/* Layer 1B: Wide Molten Sunset Coral-Amber Atmospheric Scatter (intensifies on scroll) */}
        <div
          ref={sunSunsetBloomRef}
          className="pointer-events-none absolute h-[520px] w-[520px] md:h-[720px] md:w-[720px] opacity-[0.08] will-change-[opacity,transform]"
          style={{
            mixBlendMode: "screen",
            background:
              "radial-gradient(circle closest-side, rgba(255, 224, 158, 0.72) 0%, rgba(248, 154, 88, 0.44) 24%, rgba(226, 108, 66, 0.2) 50%, rgba(192, 74, 56, 0.06) 74%, rgba(192, 74, 56, 0) 100%)",
          }}
        />

        {/* Layer 2: Delicate Telephoto Horizontal Horizon Haze Streak */}
        <div
          className="pointer-events-none absolute h-[58px] w-[320px] md:h-[74px] md:w-[460px] blur-xl opacity-45"
          style={{
            mixBlendMode: "screen",
            background:
              "radial-gradient(ellipse closest-side, rgba(255, 236, 196, 0.62) 0%, rgba(248, 176, 112, 0.26) 48%, rgba(248, 176, 112, 0) 100%)",
          }}
        />

        {/* Layer 3: Subtle Photographic f/11 Aperture Diffraction Rays (ultra-soft optical light) */}
        <div
          ref={sunRaysRef}
          className="pointer-events-none absolute h-[240px] w-[240px] md:h-[320px] md:w-[320px] opacity-36 will-change-[opacity,transform]"
          style={{
            mixBlendMode: "screen",
            maskImage:
              "radial-gradient(circle closest-side, black 0%, rgba(0,0,0,0.65) 28%, rgba(0,0,0,0.18) 62%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(circle closest-side, black 0%, rgba(0,0,0,0.65) 28%, rgba(0,0,0,0.18) 62%, transparent 100%)",
          }}
        >
          <svg
            viewBox="0 0 200 200"
            className="h-full w-full blur-[1.5px]"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="heroSunRayGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFDF5" stopOpacity="0.95" />
                <stop offset="28%" stopColor="#FFE4A8" stopOpacity="0.45" />
                <stop offset="68%" stopColor="#F5A664" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#F5A664" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g fill="url(#heroSunRayGrad)">
              {[0, 30, 60, 90, 120, 150].map((deg) => (
                <ellipse
                  key={deg}
                  cx="100"
                  cy="100"
                  rx="98"
                  ry={deg % 60 === 0 ? "2.1" : "1.3"}
                  transform={`rotate(${deg} 100 100)`}
                  opacity={deg % 60 === 0 ? "0.75" : "0.45"}
                />
              ))}
            </g>
          </svg>
        </div>

        {/* Layer 4 & 5: Exponential Inverse-Square Solar Corona + Soft Incandescent Photosphere Core */}
        <div
          ref={sunIdleCoronaRef}
          className="pointer-events-none relative flex h-[210px] w-[210px] md:h-[270px] md:w-[270px] shrink-0 items-center justify-center will-change-transform"
          style={{
            mixBlendMode: "screen",
            background:
              "radial-gradient(circle closest-side, rgba(255, 255, 250, 0.98) 0%, rgba(255, 248, 224, 0.88) 16%, rgba(255, 226, 168, 0.56) 30%, rgba(252, 184, 112, 0.24) 48%, rgba(240, 138, 76, 0.08) 70%, rgba(240, 138, 76, 0) 100%)",
          }}
        >
          {/* Warm Sunset Core Shift (thickens horizon glow to rich golden-amber on scroll) */}
          <div
            ref={sunSunsetCoreRef}
            className="pointer-events-none absolute inset-0 opacity-0 will-change-[opacity]"
            style={{
              background:
                "radial-gradient(circle closest-side, rgba(255, 250, 224, 0.95) 0%, rgba(255, 212, 128, 0.82) 18%, rgba(246, 146, 74, 0.42) 38%, rgba(224, 96, 56, 0.12) 64%, rgba(224, 96, 56, 0) 100%)",
            }}
          />

          {/* Soft Incandescent Photosphere Disc (no hard circle clipping edge) */}
          <div
            className="relative h-[56px] w-[56px] md:h-[72px] md:w-[72px] rounded-full blur-[2px]"
            style={{
              background:
                "radial-gradient(circle closest-side, #FFFFFF 0%, #FFFDF2 44%, #FFF0C4 72%, rgba(255, 218, 152, 0.55) 90%, rgba(255, 200, 120, 0) 100%)",
              boxShadow:
                "0 0 28px 10px rgba(255, 244, 210, 0.65), 0 0 64px 22px rgba(255, 204, 132, 0.35)",
            }}
          />
        </div>
      </div>

      {/* z-20: Mountain Foreground lifted to Full Mockup Framing (peak reaches ~3-5% behind right navbar edge) */}
      <div
        ref={mountainRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[-2%] h-[105%] z-20 will-change-transform"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={REDESIGN_MEDIA.mountainForeground}
          alt=""
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="h-full w-full object-cover object-[70%_top] sm:object-top"
        />
      </div>

      {/* z-[25]: Soaring Birds Layer near Upper-Right Peak */}
      <div
        ref={birdsRef}
        aria-hidden="true"
        className="pointer-events-none absolute right-[18%] sm:right-[24%] md:right-[26%] top-[14%] md:top-[15%] z-[25] w-[110px] sm:w-[150px] md:w-[178px] will-change-transform"
      >
        <div ref={birdsIdleRef} className="w-full will-change-transform">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={REDESIGN_MEDIA.birds}
            alt=""
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="h-auto w-full object-contain opacity-90"
          />
        </div>
      </div>

      {/* z-30: Full Volumetric Billowing Cumulus Clouds with natural reddish-coral alpenglow sunset tone */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[-6%] h-[42%] md:h-[48%] z-30 overflow-hidden"
        style={{
          maskImage:
            "linear-gradient(to bottom, transparent 0%, black 18%, black 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, black 18%, black 100%)",
        }}
      >
        {/* Cloud Layer 1: 58s continuous drift, opacity 0.88, reddish alpenglow color grade */}
        <div
          ref={mistARef}
          className="absolute -left-[7.5%] bottom-0 h-full w-[115%] opacity-[0.88] will-change-transform"
          style={{
            mixBlendMode: "normal",
            filter:
              "sepia(0.28) hue-rotate(-18deg) saturate(1.45) brightness(0.96)",
          }}
        >
          <div
            className="cloud-drift-ltr flex h-full w-[200%] will-change-transform"
            style={{ animationDuration: "58s" }}
          >
            {[0, 1, 2, 3].map((tile) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={`mist-a-${tile}`}
                src={REDESIGN_MEDIA.mist}
                alt=""
                loading="eager"
                className={`h-full w-1/4 shrink-0 object-cover object-top ${
                  tile % 2 === 1 ? "scale-x-[-1]" : ""
                }`}
              />
            ))}
          </div>
        </div>

        {/* Cloud Layer 2: 74s opposite drift, mirrored, opacity 0.58, matching reddish alpenglow grade */}
        <div
          ref={mistBRef}
          className="absolute -left-[7.5%] bottom-[-3%] h-[96%] w-[115%] opacity-[0.58] will-change-transform"
          style={{
            mixBlendMode: "normal",
            filter:
              "sepia(0.28) hue-rotate(-18deg) saturate(1.45) brightness(0.96)",
          }}
        >
          <div
            className="cloud-drift-rtl flex h-full w-[200%] will-change-transform"
            style={{ animationDuration: "74s" }}
          >
            {[0, 1, 2, 3].map((tile) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={`mist-b-${tile}`}
                src={REDESIGN_MEDIA.mist}
                alt=""
                loading="eager"
                className={`h-full w-1/4 shrink-0 object-cover object-top ${
                  tile % 2 === 0 ? "scale-x-[-1]" : ""
                }`}
              />
            ))}
          </div>
        </div>

        {/* Scroll-intensified masked sunset alpenglow tint across the cloud band */}
        <div
          ref={mistTintRef}
          className="pointer-events-none absolute inset-0 opacity-35 will-change-[opacity]"
          style={{
            mixBlendMode: "soft-light",
            background:
              "linear-gradient(to top, rgba(198, 86, 66, 0.28) 0%, rgba(198, 86, 66, 0.24) 55%, rgba(198, 86, 66, 0) 100%)",
          }}
        />
      </div>

      {/* z-[35]: Soft Bottom-Edge Feather blending through warm rose-alpenglow wash into #F4E9E0 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[-1px] z-[35] h-14 md:h-20"
        style={{
          background:
            "linear-gradient(to top, #F4E9E0 0%, #F4E9E0 10%, rgba(238, 214, 203, 0.84) 38%, rgba(222, 134, 112, 0.14) 72%, rgba(222, 134, 112, 0) 100%)",
        }}
      />

      {/* z-40: Calibrated Hero Copy aligned to unified max-w-[1160px] grid */}
      <div className="relative z-40 mx-auto flex h-full w-full max-w-[1160px] flex-col justify-center px-6 lg:px-10 pt-14 pb-24 md:pb-28">
        <div ref={textRef} className="space-y-4">
          <span className="inline-flex items-center rounded-full border border-white/30 bg-white/20 px-3 py-1 font-sans text-[10.5px] font-semibold uppercase tracking-[0.11em] text-white/95 backdrop-blur-md">
            {resolvedEyebrow}
          </span>

          <h1 className="font-display text-[clamp(2.5rem,4.5vw,3.75rem)] font-bold leading-[1.03] tracking-[-0.035em] max-w-[11ch] text-white [text-wrap:balance] drop-shadow-[0_2px_20px_rgba(33,23,21,0.34)]">
            {resolvedHeadline}
          </h1>

          <p className="max-w-[42ch] text-[15px] md:text-[16px] font-medium leading-[1.6] text-white/92 drop-shadow-[0_2px_14px_rgba(33,23,21,0.36)]">
            {resolvedSubtitle}
          </p>

          <div className="pt-1.5">
            <Link
              href="/destinations"
              className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-[#211715]/38 px-5 py-2.5 text-[13px] font-semibold text-white backdrop-blur-md shadow-[0_8px_22px_rgba(33,23,21,0.22)] hover:bg-[#211715]/58 transition-colors duration-300"
            >
              <span>Explore now</span>
              <ArrowRight className="h-3.5 w-3.5 text-white shrink-0" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
