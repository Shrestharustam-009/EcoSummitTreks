import Link from "next/link";
import type { ReactNode } from "react";
import { Mountain, ShieldCheck } from "lucide-react";
import TopographicContours from "@/components/redesign/TopographicContours";
import GlassCard from "@/components/storefront/GlassCard";

export default function CustomerAuthShell({
  eyebrow,
  title,
  subtitle,
  children,
  footer,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <section className="relative min-h-screen overflow-hidden bg-[#F4E9E0] text-[#211715] px-6 pt-28 md:pt-32 pb-16 flex items-center justify-center">
      <TopographicContours corners={["bottom-left", "top-right"]} />

      {/* Soft ambient sunset glow orbs behind the Liquid Glass auth card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-[420px] w-[540px] -translate-x-1/2 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(232, 160, 122, 0.34) 0%, rgba(232, 160, 122, 0) 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-[15%] h-[340px] w-[340px] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(209, 134, 108, 0.24) 0%, rgba(209, 134, 108, 0) 70%)",
        }}
      />

      <div className="relative z-10 w-full max-w-[440px] space-y-6">
        <div className="text-center space-y-2.5">
          <div className="glass-sunset mx-auto flex h-12 w-12 items-center justify-center rounded-2xl text-[#A8432E]">
            <Mountain className="h-5 w-5" />
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#A8432E]">
            {eyebrow}
          </p>
          <h1 className="font-display text-3xl sm:text-[34px] font-bold tracking-[-0.03em] leading-[1.08] text-[#211715]">
            {title}
          </h1>
          {subtitle && (
            <p className="text-[13.5px] text-[#4A3C37] leading-relaxed max-w-sm mx-auto">
              {subtitle}
            </p>
          )}
        </div>

        <GlassCard
          variant="sunset"
          hoverLift={false}
          className="rounded-3xl p-6 sm:p-8"
        >
          <div className="relative z-10">{children}</div>
        </GlassCard>

        {footer && (
          <div className="text-center text-xs text-[#4A3C37]">{footer}</div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 px-2 text-[11.5px] text-[#78655E]">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#A8432E]" />
            Protected by Argon2id &amp; Session Isolation
          </span>
          <Link
            href="/"
            className="font-semibold hover:text-[#A8432E] transition-colors"
          >
            ← Explore Treks
          </Link>
        </div>
      </div>
    </section>
  );
}
