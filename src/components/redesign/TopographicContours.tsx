"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type ContourCorner = "bottom-left" | "top-right";

// 12 irregular, meandering Himalayan elevation contours flowing out of the bottom-left corner
// Natural ridge spurs, pinched couloir bends, and double-lobe saddles (zero concentric circles/ovals)
const BOTTOM_LEFT_PATHS: readonly string[] = [
  "M-20 112 C 42 104, 88 134, 134 118 C 186 100, 212 66, 268 82 C 324 98, 344 156, 396 174 C 452 194, 514 176, 558 224 C 594 264, 578 326, 610 374 C 632 406, 650 448, 636 535",
  "M-20 144 C 36 138, 76 164, 122 150 C 170 135, 198 102, 250 116 C 304 130, 322 184, 372 200 C 424 218, 482 204, 522 248 C 556 286, 540 342, 570 388 C 590 418, 606 462, 594 535",
  "M-20 176 C 30 170, 68 194, 112 182 C 156 170, 184 138, 234 150 C 282 162, 300 212, 348 228 C 396 244, 448 232, 486 272 C 516 306, 504 358, 532 402 C 550 430, 564 472, 554 535",
  "M-20 208 C 24 202, 60 224, 102 214 C 144 204, 170 174, 216 186 C 260 198, 278 242, 324 256 C 368 270, 416 262, 450 298 C 478 328, 468 376, 494 416 C 510 442, 522 482, 512 535",
  "M-20 240 C 20 236, 54 254, 92 246 C 132 238, 156 210, 198 222 C 238 232, 256 272, 298 286 C 340 298, 384 292, 414 324 C 440 352, 432 396, 456 432 C 470 456, 480 492, 472 535",
  "M-20 272 C 16 268, 48 284, 84 278 C 120 272, 142 246, 182 258 C 218 268, 234 304, 274 316 C 312 328, 352 324, 378 352 C 402 378, 396 416, 418 448 C 430 470, 438 502, 432 535",
  "M-20 304 C 14 300, 42 314, 76 310 C 108 306, 130 284, 166 294 C 198 304, 214 336, 250 348 C 284 358, 320 356, 344 382 C 364 404, 360 438, 378 466 C 390 484, 396 512, 392 535",
  "M-20 336 C 12 334, 38 346, 68 342 C 98 338, 118 320, 150 330 C 178 338, 194 368, 226 378 C 256 388, 288 388, 310 412 C 328 432, 324 460, 340 484 C 350 500, 354 518, 352 535",
  "M-20 368 C 10 366, 34 378, 60 374 C 88 370, 106 356, 134 366 C 158 374, 174 400, 202 410 C 228 418, 256 420, 274 442 C 290 460, 288 484, 302 504 C 310 516, 314 526, 312 535",
  "M-20 400 C 8 398, 28 408, 52 406 C 76 404, 94 392, 118 402 C 140 410, 154 432, 178 442 C 200 450, 224 452, 240 472 C 252 488, 252 508, 264 535",
  "M-20 432 C 6 432, 24 440, 46 438 C 66 436, 82 428, 102 438 C 120 446, 134 464, 154 474 C 172 482, 192 488, 206 508 C 214 518, 218 528, 220 535",
  "M-20 464 C 4 464, 20 472, 38 470 C 56 468, 70 464, 86 474 C 102 484, 114 498, 132 508 C 146 516, 158 524, 168 535",
];

// 12 distinct meandering spur-and-col Himalayan contours sweeping from the top-right corner
const TOP_RIGHT_PATHS: readonly string[] = [
  "M24 -16 C 36 52, 74 88, 64 142 C 52 202, 106 244, 164 252 C 228 262, 262 222, 318 242 C 378 264, 392 332, 448 362 C 502 390, 568 364, 660 404",
  "M62 -16 C 72 46, 106 78, 98 128 C 88 182, 138 220, 192 228 C 250 236, 282 200, 334 218 C 390 238, 404 300, 456 328 C 506 354, 572 332, 660 368",
  "M100 -16 C 110 40, 140 68, 134 114 C 126 164, 172 198, 222 204 C 274 212, 304 178, 352 194 C 402 212, 416 268, 464 294 C 512 318, 576 300, 660 332",
  "M140 -16 C 148 34, 176 58, 170 100 C 164 146, 206 176, 252 182 C 300 188, 326 156, 370 172 C 416 188, 430 238, 474 262 C 518 284, 580 268, 660 296",
  "M180 -16 C 188 28, 212 48, 208 86 C 202 128, 240 154, 282 160 C 326 164, 350 136, 390 150 C 432 164, 444 208, 486 230 C 526 250, 584 236, 660 260",
  "M222 -16 C 228 22, 250 38, 246 72 C 242 110, 276 132, 314 138 C 352 142, 374 116, 410 128 C 448 140, 460 180, 498 198 C 534 216, 590 206, 660 226",
  "M264 -16 C 270 16, 290 30, 286 60 C 282 92, 312 112, 346 116 C 380 120, 400 96, 432 108 C 464 118, 476 152, 512 168 C 544 184, 596 176, 660 192",
  "M308 -16 C 314 12, 330 24, 328 48 C 324 76, 350 92, 380 96 C 410 100, 428 78, 456 88 C 484 98, 494 126, 526 140 C 556 152, 602 146, 660 160",
  "M354 -16 C 360 8, 374 18, 372 38 C 370 62, 392 74, 418 78 C 442 82, 458 62, 482 70 C 506 78, 516 102, 544 112 C 570 122, 610 118, 660 128",
  "M402 -16 C 406 4, 418 12, 418 28 C 416 48, 434 58, 456 60 C 478 64, 490 48, 512 54 C 532 60, 542 80, 566 88 C 588 96, 622 92, 660 100",
  "M452 -16 C 456 0, 466 8, 466 20 C 466 36, 480 44, 498 46 C 516 48, 526 36, 544 42 C 562 46, 572 60, 592 66 C 610 72, 634 70, 660 74",
  "M506 -16 C 510 -2, 518 4, 518 14 C 518 26, 530 32, 544 34 C 558 36, 568 26, 582 30 C 598 34, 608 44, 624 48 C 638 52, 650 50, 660 52",
];

export default function TopographicContours({
  corners = ["bottom-left", "top-right"],
  className = "",
}: {
  corners?: ContourCorner[];
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const bottomLeftRef = useRef<SVGSVGElement | null>(null);
  const topRightRef = useRef<SVGSVGElement | null>(null);

  const showBottomLeft = corners.includes("bottom-left");
  const showTopRight = corners.includes("top-right");

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const targets = [bottomLeftRef.current, topRightRef.current].filter(
          (el): el is SVGSVGElement => Boolean(el)
        );

        for (const svg of targets) {
          gsap.fromTo(
            svg,
            { yPercent: -5 },
            {
              yPercent: 5,
              ease: "none",
              scrollTrigger: {
                trigger: container,
                start: "top bottom",
                end: "bottom top",
                scrub: 1.1,
              },
            }
          );
        }
      });

      return () => mm.revert();
    },
    { scope: containerRef }
  );

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden select-none ${className}`}
    >
      {showBottomLeft && (
        <svg
          ref={bottomLeftRef}
          viewBox="0 0 640 520"
          fill="none"
          preserveAspectRatio="xMinYMax meet"
          className="absolute -bottom-8 -left-8 h-[72%] w-[56%] max-w-[680px] min-w-[340px] will-change-transform"
        >
          <g
            stroke="#5F7B6C"
            strokeWidth="1"
            strokeOpacity="0.14"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {BOTTOM_LEFT_PATHS.map((d, idx) => (
              <path key={`bl-${idx}`} d={d} />
            ))}
          </g>
        </svg>
      )}

      {showTopRight && (
        <svg
          ref={topRightRef}
          viewBox="0 0 640 520"
          fill="none"
          preserveAspectRatio="xMaxYMin meet"
          className="absolute -top-8 -right-8 h-[72%] w-[56%] max-w-[680px] min-w-[340px] will-change-transform"
        >
          <g
            stroke="#5F7B6C"
            strokeWidth="1"
            strokeOpacity="0.14"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {TOP_RIGHT_PATHS.map((d, idx) => (
              <path key={`tr-${idx}`} d={d} />
            ))}
          </g>
        </svg>
      )}
    </div>
  );
}
