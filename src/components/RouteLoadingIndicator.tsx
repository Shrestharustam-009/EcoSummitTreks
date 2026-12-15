"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { usePathname } from "next/navigation";

/**
 * Lightweight Alpenglow top route progress bar on internal navigation.
 */
export default function RouteLoadingIndicator() {
  const pathname = usePathname();
  const [active, setActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const previousPathname = useRef(pathname);
  const rafRef = useRef(0);

  const startTransit = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    setActive(true);
    setProgress(8);

    const start = performance.now();
    const duration = 420;

    const tick = () => {
      const elapsed = performance.now() - start;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(8 + eased * 92));

      if (t >= 1) {
        setTimeout(() => {
          setActive(false);
          setProgress(0);
        }, 160);
      } else {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement).closest("a");
      if (!target) return;
      if (
        target.hasAttribute("data-launch-reload") ||
        target.closest("[data-launch-reload]")
      ) {
        return;
      }
      const href = target.getAttribute("href");
      if (
        href &&
        href.startsWith("/") &&
        !href.startsWith("//") &&
        !href.startsWith("/#") &&
        !target.getAttribute("download") &&
        target.getAttribute("target") !== "_blank" &&
        href !== pathname
      ) {
        startTransit();
      }
    };
    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      cancelAnimationFrame(rafRef.current);
    };
  }, [pathname, startTransit]);

  useEffect(() => {
    if (previousPathname.current !== pathname) {
      previousPathname.current = pathname;
    }
  }, [pathname]);

  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[10000] h-[2.5px] pointer-events-none select-none bg-[#15201B]/8 overflow-hidden"
    >
      <div
        className="h-full bg-gradient-to-r from-[#2D634E] via-[#88BFA1] to-[#2D634E] shadow-[0_0_10px_rgba(45, 99, 78,0.55)] transition-all duration-75 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
