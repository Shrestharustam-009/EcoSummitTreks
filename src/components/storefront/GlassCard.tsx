"use client";

import { useRef, type HTMLAttributes, type ReactNode } from "react";

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "sunset" | "dusk";
  hoverLift?: boolean;
  as?: "div" | "article";
  children: ReactNode;
}

export default function GlassCard({
  variant = "sunset",
  hoverLift = true,
  as = "div",
  className = "",
  onPointerMove,
  children,
  ...rest
}: GlassCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (
      cardRef.current &&
      typeof window !== "undefined" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const rect = cardRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      cardRef.current.style.setProperty("--mx", `${x.toFixed(1)}px`);
      cardRef.current.style.setProperty("--my", `${y.toFixed(1)}px`);
    }
    onPointerMove?.(e);
  }

  const surfaceClass = variant === "dusk" ? "glass-dusk" : "glass-sunset";
  const liftClass = hoverLift
    ? "transition-all duration-300 ease-out hover:-translate-y-1 motion-reduce:hover:translate-y-0"
    : "transition-colors duration-300";

  const sheenBackground =
    variant === "dusk"
      ? "radial-gradient(240px circle at var(--mx, 50%) var(--my, 0%), rgba(232, 160, 122, 0.22), transparent 65%)"
      : "radial-gradient(240px circle at var(--mx, 50%) var(--my, 0%), rgba(255, 255, 255, 0.42), transparent 65%)";

  const Tag = as;

  return (
    <Tag
      ref={cardRef}
      onPointerMove={handlePointerMove}
      className={`group/glass relative overflow-hidden ${surfaceClass} ${liftClass} ${className}`}
      {...rest}
    >
      {/* Subtle cursor-following specular glass bubble highlight */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] opacity-0 transition-opacity duration-300 group-hover/glass:opacity-100 motion-reduce:hidden"
        style={{ background: sheenBackground }}
      />
      {/* Crisp specular top rim */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 z-[1] h-px ${
          variant === "dusk"
            ? "bg-gradient-to-r from-transparent via-white/30 to-transparent"
            : "bg-gradient-to-r from-transparent via-white/90 to-transparent"
        }`}
      />
      {children}
    </Tag>
  );
}
