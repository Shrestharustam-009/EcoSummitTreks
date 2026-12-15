"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function MountainRidgeTransition({
  fromColor,
  backRidgeColor = "#4A2622",
  frontRidgeColor = "#162620",
  flip = false,
}: {
  fromColor: string;
  backRidgeColor?: string;
  frontRidgeColor?: string;
  flip?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const backRef = useRef<SVGSVGElement | null>(null);
  const frontRef = useRef<SVGSVGElement | null>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (backRef.current) {
          gsap.fromTo(
            backRef.current,
            { yPercent: 14 },
            {
              yPercent: -6,
              ease: "none",
              scrollTrigger: {
                trigger: root,
                start: "top bottom",
                end: "bottom top",
                scrub: 1,
              },
            }
          );
        }
        if (frontRef.current) {
          gsap.fromTo(
            frontRef.current,
            { yPercent: 6 },
            {
              yPercent: -2,
              ease: "none",
              scrollTrigger: {
                trigger: root,
                start: "top bottom",
                end: "bottom top",
                scrub: 1,
              },
            }
          );
        }
      });

      return () => mm.revert();
    },
    { scope: rootRef }
  );

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="relative z-[2] -mt-px -mb-px w-full h-20 sm:h-28 md:h-32 overflow-hidden select-none"
      style={{
        background: `linear-gradient(180deg, ${fromColor} 0%, #B8745B 58%, #8C4A38 100%)`,
      }}
    >
      {/* Back Ridge Layer (#4A2622) with slower depth parallax */}
      <svg
        ref={backRef}
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className={`absolute inset-x-0 bottom-0 h-[112%] w-full will-change-transform ${
          flip ? "scale-x-[-1]" : ""
        }`}
      >
        <path
          d="M0 160 L0 108 L145 78 L280 96 L430 58 L575 84 L740 44 L895 76 L1050 38 L1215 72 L1345 52 L1440 76 L1440 160 Z"
          fill={backRidgeColor}
        />
      </svg>

      {/* Front Ridge Layer (#162620 or #111C18) seamlessly fusing into the dusk band below */}
      <svg
        ref={frontRef}
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className={`absolute inset-x-0 bottom-[-2px] h-[104%] w-full will-change-transform ${
          flip ? "scale-x-[-1]" : ""
        }`}
      >
        <path
          d="M0 160 L0 124 L115 92 L245 106 L385 74 L540 102 L685 72 L845 96 L995 64 L1155 90 L1305 70 L1440 96 L1440 160 Z"
          fill={frontRidgeColor}
        />
      </svg>
    </div>
  );
}
