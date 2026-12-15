"use client";

import Link from "next/link";
import { useState, useRef, useEffect, useId } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  FileCheck2,
  Home,
  IdCard,
  MapPin,
  Mountain,
  PlaneTakeoff,
  ReceiptText,
  Route,
  ShieldCheck,
  ShieldPlus,
  Siren,
  Tag,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import type { TrekRouteDTO } from "@/lib/types";
import { getStoredUtmParams, trackGenerateLead } from "@/lib/analytics";
import { REDESIGN_MEDIA } from "@/lib/media";
import TopographicContours from "@/components/redesign/TopographicContours";
import GlassCard from "@/components/storefront/GlassCard";

export default function RouteDetailsClient({
  trek,
  brandName,
}: {
  trek: TrekRouteDTO;
  brandName?: string;
}) {
  const resolvedBrand = (brandName || "").trim() || "Our expedition desk";
  const rawId = useId();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "");

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingReference, setBookingReference] = useState("");
  const [activeWaypoint, setActiveWaypoint] = useState<string | null>(null);
  const [elevInView, setElevInView] = useState(false);
  const elevRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = elevRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setElevInView(true);
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const [bookingForm, setBookingForm] = useState({
    name: "",
    email: "",
    partySize: "1",
    date: "October 2026",
  });

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingSubmitting(true);
    setBookingError("");

    try {
      const utm = getStoredUtmParams();
      const parsedSize = parseInt(bookingForm.partySize, 10);
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "TRIP_INQUIRY",
          fullName: bookingForm.name.trim(),
          email: bookingForm.email.trim(),
          routeName: trek.name,
          tripSlug: trek.linkedTripSlug || undefined,
          preferredDate: bookingForm.date,
          groupSize: Number.isFinite(parsedSize) ? parsedSize : 1,
          message: `Route reservation request for ${trek.name} (${bookingForm.partySize} climbers, target window: ${bookingForm.date}).`,
          sourcePage: `/route/${trek.slug}`,
          ...utm,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        reference?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setBookingError(json.error || "Unable to submit reservation right now.");
        return;
      }

      trackGenerateLead({
        leadType: "route_reservation",
        interest: trek.name,
        sourcePage: `/route/${trek.slug}`,
      });
      setBookingReference(json.reference || "");
      setBookingSuccess(true);
    } catch {
      setBookingError("Network error. Please try again.");
    } finally {
      setBookingSubmitting(false);
    }
  };

  const rawSvgPath =
    trek.elevationPoints?.svgPath?.trim() ||
    "M0 36 L60 31 L120 24 L180 18 L240 10 L300 32";
  const ridgePath = rawSvgPath
    .replace(/\s*L\s*300[\s,]+40\s+L\s*0[\s,]+40\s*Z?\s*$/i, "")
    .trim();
  const areaPath = `${ridgePath} L 300 40 L 0 40 Z`;
  const peakCoords = trek.elevationPoints?.peakCoords ?? { x: 240, y: 10 };

  const waypointChips = [
    { label: `${trek.startPoint} (Start)`, alt: "Trailhead" },
    {
      label: `${trek.highestPointName} (${trek.highestPoint.toLocaleString("en-US")} m)`,
      alt: "High Point",
    },
    { label: `${trek.region} Corridor`, alt: trek.range },
  ];

  return (
    <div className="flex flex-col w-full bg-[#ECF0EB] text-[#15201B]">
      {/* Full-Bleed Deep Alpenglow Dusk Hero */}
      <section
        className="relative w-full overflow-hidden pt-28 md:pt-32 pb-14 text-[#F1F5F2]"
        style={{
          background: "linear-gradient(180deg, #162620 0%, #111C18 100%)",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={REDESIGN_MEDIA.tripKhumbu}
          alt={trek.name}
          className="absolute inset-0 h-full w-full object-cover opacity-42"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(22, 38, 32,0.72) 0%, rgba(17, 28, 24,0.82) 56%, rgba(17, 28, 24,0.96) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/2 h-[320px] w-[720px] -translate-x-1/2 rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(ellipse, rgba(136, 191, 161, 0.25) 0%, rgba(136, 191, 161, 0) 70%)",
          }}
        />

        <div className="relative z-10 max-w-[1160px] mx-auto w-full px-6 lg:px-10 space-y-7">
          {/* Breadcrumb / Route Badge */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav className="flex items-center gap-2 text-xs font-medium text-[#B5C4BC]">
              <Link href="/" className="hover:text-[#88BFA1] transition-colors">
                Home
              </Link>
              <span className="opacity-40">/</span>
              <Link
                href="/treks"
                className="hover:text-[#88BFA1] transition-colors"
              >
                Treks
              </Link>
              <span className="opacity-40">/</span>
              <span className="text-[#88BFA1] font-semibold">{trek.name}</span>
            </nav>

            <span className="glass-dusk inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#88BFA1]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#88BFA1]" />
              <span>
                {trek.region} · {trek.range}
              </span>
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#88BFA1]">
                High-Altitude Alpine Route Specification
              </p>
              <h1 className="font-display text-[clamp(2rem,4vw,3.1rem)] font-bold tracking-[-0.03em] leading-[1.06] text-[#F1F5F2] max-w-3xl">
                {trek.name}
              </h1>
              <p className="text-[15.5px] sm:text-[16.5px] text-[#F1F5F2]/80 max-w-2xl leading-[1.68]">
                {trek.description}
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <a
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#2D634E] hover:bg-[#214D3C] text-[#F7FAF7] text-[13.5px] font-semibold transition-colors shadow-md"
                  href="#elevation-profile"
                >
                  <span>Inspect Profile</span>
                  <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
                <a
                  className="glass-dusk inline-flex items-center gap-2 px-6 py-3 rounded-full text-[#F1F5F2] hover:bg-white/15 text-[13.5px] font-semibold transition-colors"
                  href="#pricing"
                >
                  <span>Manifest &amp; Breakdown</span>
                  <ReceiptText
                    className="h-4 w-4 shrink-0 text-[#88BFA1]"
                    aria-hidden="true"
                  />
                </a>
                {trek.linkedTripSlug && (
                  <Link
                    href={`/destinations/${trek.linkedTripSlug}`}
                    className="glass-dusk inline-flex items-center gap-2 px-5 py-3 rounded-full text-[#88BFA1] hover:bg-white/15 text-[13.5px] font-semibold transition-colors"
                  >
                    <span>Full Package Details</span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </Link>
                )}
              </div>
            </div>

            {/* 3-Metric Dusk Liquid Glass Panel */}
            <div className="lg:col-span-4 glass-dusk p-6 rounded-2xl">
              <div className="grid grid-cols-3 gap-4">
                <div className="flex flex-col">
                  <span className="font-display tabular-meta text-2xl sm:text-3xl font-bold text-[#F1F5F2] leading-none">
                    {trek.duration}
                  </span>
                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#B5C4BC] mt-2">
                    Days Out
                  </span>
                </div>
                <div className="flex flex-col pl-4 border-l border-white/15">
                  <span className="font-display tabular-meta text-2xl sm:text-3xl font-bold text-[#88BFA1] leading-none">
                    {trek.highestPoint.toLocaleString("en-US")}
                  </span>
                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#B5C4BC] mt-2">
                    Meters Peak
                  </span>
                </div>
                <div className="flex flex-col pl-4 border-l border-white/15">
                  <span className="font-display tabular-meta text-2xl sm:text-3xl font-bold text-[#F1F5F2] leading-none">
                    124
                  </span>
                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#B5C4BC] mt-2">
                    Kilometers
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Technical Stat Ribbon */}
      <section className="relative w-full bg-[#E4EBE3]/75 py-10 border-b border-[#15201B]/8">
        <div className="max-w-[1160px] mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <GlassCard variant="sunset" className="rounded-2xl p-5">
              <div className="relative z-10 flex flex-col justify-between h-full space-y-3">
                <div className="flex items-center justify-between text-[#62746A]">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.09em]">
                    Maximum Altitude
                  </span>
                  <Mountain
                    className="h-4.5 w-4.5 shrink-0 text-[#2D634E]"
                    aria-hidden="true"
                  />
                </div>
                <div className="font-display tabular-meta text-2xl font-bold text-[#15201B]">
                  {trek.highestPoint.toLocaleString("en-US")}{" "}
                  <span className="text-sm font-medium text-[#62746A]">m</span>
                </div>
                <p className="text-xs text-[#62746A]">
                  Peak: <strong className="text-[#15201B]">{trek.highestPointName}</strong>
                </p>
              </div>
            </GlassCard>

            <GlassCard variant="sunset" className="rounded-2xl p-5">
              <div className="relative z-10 flex flex-col justify-between h-full space-y-3">
                <div className="flex items-center justify-between text-[#62746A]">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.09em]">
                    Walking Distance
                  </span>
                  <Route
                    className="h-4.5 w-4.5 shrink-0 text-[#2D634E]"
                    aria-hidden="true"
                  />
                </div>
                <div className="font-display tabular-meta text-2xl font-bold text-[#15201B]">
                  124 <span className="text-sm font-medium text-[#62746A]">km</span>
                </div>
                <p className="text-xs text-[#62746A]">
                  Surveyed alpine trail corridor
                </p>
              </div>
            </GlassCard>

            <GlassCard variant="sunset" className="rounded-2xl p-5">
              <div className="relative z-10 flex flex-col justify-between h-full space-y-3">
                <div className="flex items-center justify-between text-[#62746A]">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.09em]">
                    Daily Average
                  </span>
                  <Clock
                    className="h-4.5 w-4.5 shrink-0 text-[#2D634E]"
                    aria-hidden="true"
                  />
                </div>
                <div className="font-display tabular-meta text-2xl font-bold text-[#15201B]">
                  8.8{" "}
                  <span className="text-sm font-medium text-[#62746A]">km/day</span>
                </div>
                <p className="text-xs text-[#62746A]">
                  Acclimatization-paced stages
                </p>
              </div>
            </GlassCard>

            <GlassCard variant="sunset" className="rounded-2xl p-5">
              <div className="relative z-10 flex flex-col justify-between h-full space-y-3">
                <div className="flex items-center justify-between text-[#62746A]">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.09em]">
                    Ascent Total
                  </span>
                  <TrendingUp
                    className="h-4.5 w-4.5 shrink-0 text-[#2D634E]"
                    aria-hidden="true"
                  />
                </div>
                <div className="font-display tabular-meta text-2xl font-bold text-[#15201B]">
                  6,420{" "}
                  <span className="text-sm font-medium text-[#62746A]">m</span>
                </div>
                <p className="text-xs text-[#62746A]">
                  Cumulative vertical climb
                </p>
              </div>
            </GlassCard>
          </div>
        </div>
      </section>

      {/* Route Topography & Glowing Ember Elevation Profile (Wired to TrekRoute.svgPath) */}
      <section
        id="elevation-profile"
        className="relative overflow-hidden py-14 md:py-18"
      >
        <TopographicContours corners={["bottom-left", "top-right"]} />

        <div className="relative z-10 max-w-[1160px] mx-auto w-full px-6 lg:px-10 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                Topographic Elevation Profile
              </p>
              <h2 className="mt-1 font-display text-[clamp(1.75rem,2.6vw,2.35rem)] font-bold tracking-[-0.028em] text-[#15201B]">
                Waypoints &amp; Hypsometric Curve
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="glass-sunset inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#15201B]">
                <span className="w-2 h-2 rounded-full bg-[#2D634E]" />
                Ember Elevation Profile
              </span>
              <span className="glass-sunset inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#2D634E]">
                <span className="w-2 h-2 rounded-full bg-[#88BFA1]" />
                {trek.highestPointName} ({trek.highestPoint.toLocaleString("en-US")} m)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Elevation Profile Canvas wired directly to trek.elevationPoints.svgPath */}
            <div className="lg:col-span-8 flex flex-col gap-5">
              <GlassCard
                variant="sunset"
                hoverLift={false}
                className="rounded-3xl p-6 sm:p-7"
              >
                <div className="relative z-10">
                  <div className="flex flex-wrap justify-between items-start gap-3 mb-6">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#62746A]">
                        Surveyed Profile Analysis
                      </p>
                      <h3 className="font-display text-xl font-bold text-[#15201B] mt-0.5">
                        {trek.startPoint} to {trek.highestPointName}
                      </h3>
                    </div>
                    <span className="rounded-full border border-white/80 bg-white/65 px-3 py-1 text-[11px] font-semibold text-[#2D634E]">
                      Datum: WGS 84
                    </span>
                  </div>

                  {/* Glowing Ember SVG Graph directly driven by TrekRoute.svgPath */}
                  <div
                    ref={elevRef}
                    className="w-full h-56 sm:h-64 relative rounded-2xl bg-[#162620] p-5 sm:p-6 overflow-hidden border border-white/15 shadow-inner"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          "radial-gradient(ellipse at 70% 15%, rgba(232,138,96,0.22) 0%, rgba(17, 28, 24,0) 70%)",
                      }}
                    />

                    <div className="relative z-10 h-full w-full">
                      <svg
                        className="w-full h-full overflow-visible"
                        preserveAspectRatio="none"
                        viewBox="0 0 300 40"
                      >
                        <defs>
                          <linearGradient
                            id={`route-area-${safeId}`}
                            x1="0"
                            x2="0"
                            y1="0"
                            y2="1"
                          >
                            <stop offset="0%" stopColor="#88BFA1" stopOpacity="0.4" />
                            <stop offset="65%" stopColor="#2D634E" stopOpacity="0.14" />
                            <stop offset="100%" stopColor="#111C18" stopOpacity="0" />
                          </linearGradient>
                          <linearGradient
                            id={`route-stroke-${safeId}`}
                            x1="0"
                            x2="1"
                            y1="0"
                            y2="0"
                          >
                            <stop offset="0%" stopColor="#2D634E" />
                            <stop offset="50%" stopColor="#88BFA1" />
                            <stop offset="100%" stopColor="#F5B692" />
                          </linearGradient>
                          <filter
                            id={`route-glow-${safeId}`}
                            x="-10%"
                            y="-30%"
                            width="120%"
                            height="160%"
                          >
                            <feGaussianBlur stdDeviation="1.4" result="blur" />
                            <feMerge>
                              <feMergeNode in="blur" />
                              <feMergeNode in="SourceGraphic" />
                            </feMerge>
                          </filter>
                        </defs>

                        {[8, 16, 24, 32, 40].map((yVal) => (
                          <line
                            key={yVal}
                            x1="0"
                            x2="300"
                            y1={yVal}
                            y2={yVal}
                            stroke="#F1F5F2"
                            strokeOpacity="0.12"
                            strokeDasharray="3 4"
                            vectorEffect="non-scaling-stroke"
                          />
                        ))}

                        {/* Area fill under TrekRoute.svgPath */}
                        <path
                          d={areaPath}
                          fill={`url(#route-area-${safeId})`}
                          className={`transition-opacity duration-700 ${
                            elevInView ? "opacity-100" : "opacity-0"
                          }`}
                        />

                        {/* Glowing Ember primary contour from TrekRoute.svgPath */}
                        <path
                          d={ridgePath}
                          fill="none"
                          stroke={`url(#route-stroke-${safeId})`}
                          strokeWidth="2.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          vectorEffect="non-scaling-stroke"
                          filter={`url(#route-glow-${safeId})`}
                          strokeDasharray="900"
                          strokeDashoffset={elevInView ? "0" : "900"}
                          style={{
                            transition:
                              "stroke-dashoffset 1.4s cubic-bezier(0.16, 1, 0.3, 1)",
                          }}
                        />
                      </svg>

                      {/* Aspect-ratio-safe circular summit marker from TrekRoute.peakCoords */}
                      <button
                        type="button"
                        aria-label={`Highlight ${trek.highestPointName}`}
                        onClick={() =>
                          setActiveWaypoint(
                            `${trek.highestPointName} (${trek.highestPoint.toLocaleString("en-US")} m)`
                          )
                        }
                        className="absolute -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full cursor-pointer transition-opacity duration-500 delay-300"
                        style={{
                          left: `${(peakCoords.x / 300) * 100}%`,
                          top: `${(peakCoords.y / 40) * 100}%`,
                          opacity: elevInView ? 1 : 0,
                        }}
                      >
                        <span className="absolute h-6 w-6 rounded-full bg-[#88BFA1]/35 animate-pulse" />
                        <span className="relative h-3 w-3 rounded-full bg-[#F7FAF7] border-2 border-[#2D634E] shadow-[0_0_12px_rgba(232,138,96,0.9)]" />
                      </button>
                    </div>

                    {/* Floating summit badge */}
                    <button
                      type="button"
                      onClick={() =>
                        setActiveWaypoint(
                          `${trek.highestPointName} (${trek.highestPoint.toLocaleString("en-US")} m)`
                        )
                      }
                      className="glass-dusk absolute top-4 right-4 z-20 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold text-[#F1F5F2] cursor-pointer"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#88BFA1]" />
                      <span className="tabular-meta">
                        {trek.highestPoint.toLocaleString("en-US")} m ·{" "}
                        {trek.highestPointName}
                      </span>
                    </button>
                  </div>

                  {/* Interactive Station Selectors */}
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {waypointChips.map((wp) => (
                      <button
                        key={wp.label}
                        type="button"
                        onClick={() => setActiveWaypoint(wp.label)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                          activeWaypoint === wp.label
                            ? "bg-[#2D634E] text-[#F7FAF7]"
                            : "border border-white/80 bg-white/60 text-[#3A4A42] hover:border-[#2D634E]/40 hover:text-[#15201B]"
                        }`}
                      >
                        {wp.label}
                      </button>
                    ))}
                  </div>

                  {activeWaypoint && (
                    <div className="mt-3.5 px-4 py-2.5 rounded-2xl bg-white/70 border border-white/85 flex items-center justify-between text-xs text-[#3A4A42]">
                      <span>
                        Selected Waypoint:{" "}
                        <strong className="text-[#15201B]">
                          {activeWaypoint}
                        </strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveWaypoint(null)}
                        className="text-[#2D634E] hover:underline font-semibold cursor-pointer"
                      >
                        Clear
                      </button>
                    </div>
                  )}
                </div>
              </GlassCard>

              {/* 3 Key Altitude Stages */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="itinerary">
                <GlassCard variant="sunset" className="rounded-2xl p-5">
                  <div className="relative z-10 flex flex-col justify-between h-full">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#2D634E]">
                        Acclimatization Stage
                      </span>
                      <h4 className="font-display text-lg font-bold text-[#15201B] mt-1">
                        Namche / Mid-Valley
                      </h4>
                      <p className="text-[13px] text-[#3A4A42] mt-2 leading-relaxed">
                        Crucial physiological stabilization stop paired with
                        active ridge hikes and oxygen saturation monitoring.
                      </p>
                    </div>
                    <div className="mt-4 pt-3 flex items-baseline justify-between border-t border-[#15201B]/10">
                      <span className="font-display tabular-meta text-xl font-bold text-[#2D634E]">
                        3,440 m
                      </span>
                      <span className="text-[11px] font-semibold text-[#62746A]">
                        Rest Node
                      </span>
                    </div>
                  </div>
                </GlassCard>

                <GlassCard variant="sunset" className="rounded-2xl p-5">
                  <div className="relative z-10 flex flex-col justify-between h-full">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#2D634E]">
                        High Alpine Ridge
                      </span>
                      <h4 className="font-display text-lg font-bold text-[#15201B] mt-1">
                        Upper Monastery Line
                      </h4>
                      <p className="text-[13px] text-[#3A4A42] mt-2 leading-relaxed">
                        Transition above tree line along glacial moraines,
                        ancient chortens, and panoramic amphitheaters.
                      </p>
                    </div>
                    <div className="mt-4 pt-3 flex items-baseline justify-between border-t border-[#15201B]/10">
                      <span className="font-display tabular-meta text-xl font-bold text-[#2D634E]">
                        4,150 m
                      </span>
                      <span className="text-[11px] font-semibold text-[#62746A]">
                        Upper Camp
                      </span>
                    </div>
                  </div>
                </GlassCard>

                <GlassCard variant="sunset" className="rounded-2xl p-5">
                  <div className="relative z-10 flex flex-col justify-between h-full">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#2D634E]">
                        Route Apex
                      </span>
                      <h4 className="font-display text-lg font-bold text-[#15201B] mt-1">
                        {trek.highestPointName}
                      </h4>
                      <p className="text-[13px] text-[#3A4A42] mt-2 leading-relaxed">
                        Highest surveyed point on the {trek.name} traverse with
                        guided pre-dawn departure for clear summit light.
                      </p>
                    </div>
                    <div className="mt-4 pt-3 flex items-baseline justify-between border-t border-[#15201B]/10">
                      <span className="font-display tabular-meta text-xl font-bold text-[#2D634E]">
                        {trek.highestPoint.toLocaleString("en-US")} m
                      </span>
                      <span className="text-[11px] font-semibold text-[#62746A]">
                        High Point
                      </span>
                    </div>
                  </div>
                </GlassCard>
              </div>
            </div>

            {/* Right Column: Sector Photography & Telemetry */}
            <div className="lg:col-span-4 flex flex-col gap-5">
              <GlassCard
                variant="sunset"
                hoverLift={false}
                className="rounded-3xl p-5"
              >
                <div className="relative z-10 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                      Topographic Sector
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15201B]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2D634E]" />
                      {trek.district}
                    </span>
                  </div>

                  <div className="relative h-64 w-full rounded-2xl overflow-hidden bg-[#162620]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={REDESIGN_MEDIA.tripManaslu}
                      alt={`${trek.region} mountain sector`}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#111C18]/70 via-transparent to-transparent" />
                    <div className="glass-dusk absolute bottom-3 left-3 px-3 py-1.5 rounded-full flex items-center gap-1.5 text-xs font-semibold text-[#F1F5F2]">
                      <MapPin className="h-3.5 w-3.5 text-[#88BFA1]" />
                      <span>{trek.range}</span>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-[13px]">
                    <div className="flex justify-between items-baseline gap-3 text-[#62746A]">
                      <span className="shrink-0">Start Point</span>
                      <span className="text-[#15201B] font-semibold text-right">
                        {trek.startPoint}
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline gap-3 text-[#62746A]">
                      <span className="shrink-0">Terrain Composition</span>
                      <span className="text-[#15201B] font-semibold text-right">
                        Granite / Glacial Trail
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline gap-3 text-[#62746A]">
                      <span className="shrink-0">Best Season</span>
                      <span className="text-[#15201B] font-semibold text-right">
                        {trek.seasonLabel}
                      </span>
                    </div>
                  </div>
                </div>
              </GlassCard>

              <GlassCard
                variant="sunset"
                hoverLift={false}
                className="rounded-2xl p-4"
              >
                <div className="relative z-10 flex items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    className="w-20 h-20 rounded-xl object-cover shrink-0 grayscale contrast-105"
                    alt="Himalayan ridge expedition"
                    src={REDESIGN_MEDIA.aboutExpedition}
                  />
                  <div className="min-w-0">
                    <span className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#2D634E]">
                      Field Logistics
                    </span>
                    <p className="font-display text-[15px] font-bold text-[#15201B] mt-0.5">
                      Sherpa-Led Operations
                    </p>
                    <p className="text-xs text-[#3A4A42] mt-1 leading-relaxed">
                      Satellite check-ins, daily SpO₂ checks, and insured
                      mountain staff on every stage.
                    </p>
                  </div>
                </div>
              </GlassCard>
            </div>
          </div>
        </div>
      </section>

      {/* Route Specification & Operational Standards */}
      <section className="w-full bg-[#E4EBE3]/70 py-14 md:py-18 border-y border-[#15201B]/8">
        <div className="max-w-[1160px] mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* 8-Property Specification Card */}
            <div className="lg:col-span-5 space-y-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                  Route Specification
                </p>
                <h3 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#15201B] mt-1">
                  Expedition Parameters
                </h3>
              </div>

              <GlassCard
                variant="sunset"
                hoverLift={false}
                className="rounded-3xl p-6"
              >
                <div className="relative z-10 divide-y divide-[#15201B]/8 text-[13.5px]">
                  {[
                    { icon: PlaneTakeoff, label: "Start Point", value: trek.startPoint },
                    { icon: Home, label: "Highest Camp", value: trek.highestPointName },
                    { icon: AlertTriangle, label: "Difficulty", value: `${trek.difficulty} Alpine` },
                    { icon: Calendar, label: "Best Season", value: trek.seasonLabel },
                    { icon: IdCard, label: "Permits Required", value: "TIMS & Conservation Area" },
                    {
                      icon: Tag,
                      label: "Base Tariff",
                      value: `Rs. ${(trek.priceFrom * 100).toLocaleString("en-US")}`,
                    },
                    { icon: Users, label: "Group Ratio", value: "Max 4 trekkers per guide" },
                    { icon: Siren, label: "Evacuation Protocol", value: "Satellite SOS & Heli" },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <span className="text-[#3A4A42] flex items-center gap-2">
                        <row.icon
                          className="h-4 w-4 shrink-0 text-[#2D634E]"
                          aria-hidden="true"
                        />
                        {row.label}
                      </span>
                      <span className="tabular-meta font-semibold text-[#15201B] text-right">
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>

            {/* Narrative & Standards */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                  Route Architecture &amp; Safety
                </p>
                <h3 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#15201B] mt-1 mb-4">
                  Acclimatization-First Progression
                </h3>
                <p className="text-[15px] text-[#3A4A42] leading-[1.72] mb-4">
                  Every traverse follows traditional mountain corridors before
                  ascending onto high alpine ridges and glacial moraines.
                  Dedicated acclimatization days are engineered directly into
                  the schedule to match safe physiological ascent guidelines.
                </p>
                <p className="text-[14.5px] text-[#3A4A42] leading-[1.72]">
                  We strictly regulate sleeping altitude gain above 3,200 meters,
                  pairing each major vertical push with active afternoon
                  recovery hikes and evening guide health briefings.
                </p>
              </div>

              <div className="space-y-3.5">
                {[
                  {
                    icon: ShieldPlus,
                    title: "24/7 Emergency Evacuation Coordination",
                    body: "Rapid satellite-linked helicopter rescue coordination on standby in Kathmandu and regional mountain hubs.",
                  },
                  {
                    icon: ShieldCheck,
                    title: "Licensed Himalayan Mountain Guides",
                    body: "Certified guides leading every departure from Kathmandu with Wilderness First Responder training and pulse oximeters.",
                  },
                  {
                    icon: FileCheck2,
                    title: "Frictionless Field Logistics",
                    body: "Permits, teahouse lodges, and porter logistics fully managed under fair wage guarantees and strict 20kg load caps.",
                  },
                ].map((item) => (
                  <GlassCard
                    key={item.title}
                    variant="sunset"
                    hoverLift={false}
                    className="rounded-2xl p-4 sm:p-5"
                  >
                    <div className="relative z-10 flex items-start gap-4">
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-[#2D634E] text-[#F7FAF7] shrink-0">
                        <item.icon className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                      <div>
                        <h4 className="font-display text-[15.5px] font-bold text-[#15201B]">
                          {item.title}
                        </h4>
                        <p className="text-[13.5px] text-[#3A4A42] mt-0.5 leading-relaxed">
                          {item.body}
                        </p>
                      </div>
                    </div>
                  </GlassCard>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Transparent Cost Breakdown */}
      <section
        className="max-w-[1160px] mx-auto w-full px-6 lg:px-10 py-14 md:py-18"
        id="pricing"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
              Transparent Economics
            </p>
            <h2 className="font-display text-[clamp(1.75rem,2.6vw,2.35rem)] font-bold tracking-[-0.028em] text-[#15201B] mt-1">
              Expedition Cost Breakdown
            </h2>
          </div>
          <p className="text-[14.5px] text-[#3A4A42] max-w-md leading-relaxed">
            {resolvedBrand} operates on total fee transparency—no hidden lodge
            surcharges, undisclosed permit fees, or surprise trail levies.
          </p>
        </div>

        <GlassCard
          variant="sunset"
          hoverLift={false}
          className="rounded-3xl p-6 sm:p-8"
        >
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 divide-y divide-[#15201B]/10">
              <div className="grid grid-cols-12 text-[#62746A] text-[11px] font-semibold uppercase tracking-[0.09em] pb-3">
                <span className="col-span-7">Operational Line Item</span>
                <span className="col-span-2 text-center">Status</span>
                <span className="col-span-3 text-right">Estimate (Rs.)</span>
              </div>

              {[
                {
                  title: "Regulatory & Park Permits",
                  sub: "National Park Entry, Rural Municipality Permit & TIMS",
                  cost: "Rs. 18,000",
                },
                {
                  title: "Tea House Lodging & Daily Board",
                  sub: "Twin mountain lodge rooms & 3 daily meals + boiled water",
                  cost: "Rs. 72,000",
                },
                {
                  title: "Sherpa Team & Head Mountain Guide",
                  sub: "Licensed lead guide, assistant guide, and insured porter support",
                  cost: "Rs. 56,000",
                },
                {
                  title: "Medical Safety & Satellite Ops",
                  sub: "Satellite SOS comms, medical kit, pulse oximeter monitoring",
                  cost: "Rs. 24,000",
                },
                {
                  title: "Regional Trailhead Transfers",
                  sub: "Round-trip flights or private overland transfers per itinerary",
                  cost: "Rs. 15,000",
                },
              ].map((line) => (
                <div
                  key={line.title}
                  className="grid grid-cols-12 items-center py-3.5 text-[14px]"
                >
                  <div className="col-span-7 pr-3">
                    <p className="font-semibold text-[#15201B]">{line.title}</p>
                    <p className="text-xs text-[#62746A] mt-0.5">{line.sub}</p>
                  </div>
                  <div className="col-span-2 text-center text-[11px] font-semibold text-emerald-800">
                    Included
                  </div>
                  <div className="col-span-3 text-right font-display tabular-meta font-bold text-[#15201B]">
                    {line.cost}
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4 rounded-2xl border border-white/85 bg-white/65 p-6 flex flex-col justify-between space-y-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#62746A]">
                    All-Inclusive Total
                  </span>
                  <span className="rounded-full bg-[#2D634E]/12 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#2D634E]">
                    {trek.difficulty}
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-display tabular-meta text-3xl font-bold text-[#2D634E] leading-none">
                    Rs. {(trek.priceFrom * 100).toLocaleString("en-US")}
                  </span>
                  <span className="text-xs font-medium text-[#62746A]">
                    / Person
                  </span>
                </div>
                <p className="text-xs text-[#3A4A42] mt-4 leading-relaxed">
                  Flexible departure scheduling and private guide upgrades
                  available upon request from our Kathmandu operations desk.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setBookingModalOpen(true)}
                className="w-full py-3 px-6 rounded-full bg-[#2D634E] hover:bg-[#214D3C] text-[#F7FAF7] text-sm font-semibold transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Reserve This Route</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>
        </GlassCard>
      </section>

      {/* Reservation Modal */}
      {bookingModalOpen && (
        <div
          className="fixed inset-0 z-[70] bg-[#111C18]/70 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => {
            setBookingModalOpen(false);
            setBookingSuccess(false);
          }}
        >
          <div
            className="rounded-3xl border border-white/80 bg-[#ECF0EB]/95 backdrop-blur-2xl max-w-lg w-full p-7 sm:p-8 shadow-2xl space-y-5 relative text-[#15201B]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close reservation modal"
              onClick={() => {
                setBookingModalOpen(false);
                setBookingSuccess(false);
              }}
              className="absolute top-5 right-5 w-9 h-9 rounded-full border border-white/80 bg-white/70 flex items-center justify-center text-[#15201B] hover:bg-white cursor-pointer"
            >
              <X className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
            </button>

            {!bookingSuccess ? (
              <form onSubmit={handleBookingSubmit} className="space-y-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                    Expedition Reservation
                  </p>
                  <h3 className="font-display text-2xl font-bold text-[#15201B] mt-0.5">
                    Reserve {trek.name}
                  </h3>
                  <p className="tabular-meta text-xs text-[#62746A] mt-1">
                    Starting from Rs.{" "}
                    {(trek.priceFrom * 100).toLocaleString("en-US")} · No
                    immediate deposit required
                  </p>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#62746A] block">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Your full name"
                    className="w-full px-4 py-2.5 rounded-xl bg-white/70 text-[#15201B] border border-white/85 text-sm focus:outline-none focus:border-[#2D634E]"
                    value={bookingForm.name}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, name: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#62746A] block">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="you@domain.com"
                    className="w-full px-4 py-2.5 rounded-xl bg-white/70 text-[#15201B] border border-white/85 text-sm focus:outline-none focus:border-[#2D634E]"
                    value={bookingForm.email}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, email: e.target.value })
                    }
                  />
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#62746A] block">
                      Party Size
                    </label>
                    <select
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/70 text-[#15201B] border border-white/85 text-sm focus:outline-none focus:border-[#2D634E]"
                      value={bookingForm.partySize}
                      onChange={(e) =>
                        setBookingForm({
                          ...bookingForm,
                          partySize: e.target.value,
                        })
                      }
                    >
                      <option value="1">1 Climber</option>
                      <option value="2">2 Climbers</option>
                      <option value="3-4">3–4 Climbers</option>
                      <option value="5-8">5–8 (Full Cohort)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#62746A] block">
                      Target Window
                    </label>
                    <select
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/70 text-[#15201B] border border-white/85 text-sm focus:outline-none focus:border-[#2D634E]"
                      value={bookingForm.date}
                      onChange={(e) =>
                        setBookingForm({ ...bookingForm, date: e.target.value })
                      }
                    >
                      <option value="October 2026">October 2026</option>
                      <option value="November 2026">November 2026</option>
                      <option value="March 2027">March 2027</option>
                      <option value="April 2027">April 2027</option>
                    </select>
                  </div>
                </div>

                {bookingError && (
                  <p className="text-xs text-rose-700 font-medium">
                    {bookingError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={bookingSubmitting}
                  className="w-full py-3 rounded-full bg-[#2D634E] hover:bg-[#214D3C] text-[#F7FAF7] text-sm font-semibold transition-colors shadow-sm mt-2 cursor-pointer disabled:opacity-60"
                >
                  {bookingSubmitting
                    ? "Logging Reservation..."
                    : "Confirm Reservation Request"}
                </button>
              </form>
            ) : (
              <div className="py-6 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-600/15 border border-emerald-600/30 text-emerald-800 flex items-center justify-center mx-auto">
                  <CheckCircle2
                    className="h-7 w-7 shrink-0"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="font-display text-2xl font-bold text-[#15201B]">
                  Reservation Logged
                </h3>
                {bookingReference && (
                  <span className="tabular-meta inline-block rounded-full border border-white/85 bg-white/75 px-3.5 py-1 text-xs font-semibold text-[#2D634E]">
                    Ref · {bookingReference}
                  </span>
                )}
                <p className="text-sm text-[#3A4A42] leading-relaxed">
                  We have registered your provisional reservation for{" "}
                  <strong className="text-[#15201B]">{trek.name}</strong> (
                  {bookingForm.date}). A verified equipment list and briefing
                  document have been queued for{" "}
                  <strong className="text-[#15201B]">
                    {bookingForm.email}
                  </strong>
                  .
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setBookingModalOpen(false);
                    setBookingSuccess(false);
                  }}
                  className="px-6 py-2.5 rounded-full bg-[#2D634E] hover:bg-[#214D3C] text-[#F7FAF7] text-xs font-semibold cursor-pointer"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
