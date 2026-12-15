"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Backpack,
  BedDouble,
  BookOpen,
  Bus,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Expand,
  FileText,
  Footprints,
  Gauge,
  Globe,
  HelpCircle,
  Images,
  Info,
  Map as MapIcon,
  MapPin,
  MessageSquareQuote,
  Mountain,
  PenLine,
  Plane,
  PlayCircle,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  Users,
  Utensils,
  Wallet,
  X,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { BookingPanel } from "@/components/destinations/BookingPanel";
import { ElevationProfile } from "@/components/destinations/ElevationProfile";
import { TripCard } from "@/components/destinations/TripCard";
import { TripWeatherWidget } from "@/components/destinations/TripWeatherWidget";
import { WriteReviewModal } from "@/components/destinations/WriteReviewModal";
import CompareToggleButton from "@/components/redesign/CompareToggleButton";
import TopographicContours from "@/components/redesign/TopographicContours";
import TripPriceDisplay from "@/components/redesign/TripPriceDisplay";
import { getFallbackTripImage } from "@/components/redesign/types";
import LanguageSwitcher from "@/components/site/LanguageSwitcher";
import GlassCard from "@/components/storefront/GlassCard";
import { CATEGORIES, REGIONS } from "@/data/trips";
import { trackViewTrip } from "@/lib/analytics";
import {
  formatDisplayPricesInline,
  resolveDisplayPrices,
  scaleCurrencyPrice,
} from "@/lib/booking";
import { REDESIGN_MEDIA, resolveMediaUrl } from "@/lib/media";
import { resolveTripAiSummary } from "@/lib/trip-ai-summary";
import type {
  TripCustomSectionDTO,
  TripDTO,
  TripServiceIconKey,
} from "@/lib/types";
import {
  formatPriceTierLabel,
  formatSeasonRange,
  resolveTripWeatherLocation,
} from "@/lib/weather-locations";

function GuideTopicIcon({
  title,
  className = "h-4 w-4",
}: {
  title: string;
  className?: string;
}) {
  const lower = title.toLowerCase();
  if (/fitness|training|difficulty|prep/.test(lower)) {
    return <Gauge className={className} />;
  }
  if (/season|weather|time|month|climate/.test(lower)) {
    return <Sun className={className} />;
  }
  if (/accommodat|teahouse|lodge|hotel|stay/.test(lower)) {
    return <BedDouble className={className} />;
  }
  if (/food|meal|water|drink|diet/.test(lower)) {
    return <Utensils className={className} />;
  }
  if (/flight|lukla|baggage|delay|transport/.test(lower)) {
    return <Plane className={className} />;
  }
  if (/permit|document|visa|insurance|paper/.test(lower)) {
    return <FileText className={className} />;
  }
  if (/altitude|acclimat|ams|elevation|sickness/.test(lower)) {
    return <Mountain className={className} />;
  }
  if (/safety|guide|emergency|rescue|support/.test(lower)) {
    return <ShieldCheck className={className} />;
  }
  if (/pack|gear|equip|cloth|boot/.test(lower)) {
    return <Backpack className={className} />;
  }
  return <Compass className={className} />;
}

function ServiceGroupIcon({
  icon,
  className = "h-3.5 w-3.5",
}: {
  icon: TripServiceIconKey;
  className?: string;
}) {
  switch (icon) {
    case "accommodation":
      return <BedDouble className={className} />;
    case "meals":
      return <Utensils className={className} />;
    case "transport":
      return <Bus className={className} />;
    case "guide":
      return <Users className={className} />;
    case "equipment":
      return <Mountain className={className} />;
    case "permits":
      return <FileText className={className} />;
    case "support":
      return <ShieldCheck className={className} />;
    default:
      return <Info className={className} />;
  }
}

function formatSlugLabel(slug: string, kind: "region" | "category"): string {
  if (kind === "region") {
    const found = REGIONS.find((r) => r.id === slug);
    if (found) return found.label;
  } else {
    const found = CATEGORIES.find((c) => c.id === slug);
    if (found) return found.label;
  }
  return slug
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function formatStageLabel(day: string, unit: string): string {
  const trimmed = day.trim();
  if (/^(day|stage)\b/i.test(trimmed)) return trimmed;
  return `${unit} ${trimmed}`;
}

function formatPaddedStageLabel(day: string, unit: string): string {
  const trimmed = day.trim();
  const numMatch = /^(?:(?:day|stage)\s+)?(\d+)$/i.exec(trimmed);
  if (numMatch) {
    return `${unit} ${numMatch[1].padStart(2, "0")}`;
  }
  if (/^(day|stage)\b/i.test(trimmed)) return trimmed;
  return `${unit} ${trimmed}`;
}

function formatShortDate(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function departureStatusStyle(status: string): string {
  switch (status) {
    case "GUARANTEED":
      return "bg-emerald-600/12 text-emerald-800 border-emerald-600/25";
    case "LIMITED":
      return "bg-amber-600/12 text-amber-900 border-amber-600/25";
    case "SOLD_OUT":
      return "bg-rose-600/12 text-rose-800 border-rose-600/25";
    case "CANCELLED":
      return "bg-[#211715]/8 text-[#78655E] border-[#211715]/15";
    default:
      return "bg-[#A8432E]/12 text-[#A8432E] border-[#A8432E]/25";
  }
}

function splitHighlight(text: string): { title: string | null; body: string } {
  const colonIdx = text.indexOf(":");
  if (colonIdx > 0 && colonIdx <= 60) {
    const title = text.slice(0, colonIdx).trim();
    const body = text.slice(colonIdx + 1).trim();
    if (title && body) return { title, body };
  }
  return { title: null, body: text };
}

function renderInlineEmphasis(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#211715]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function renderTextBlockLines(lines: string[], key: number | string) {
  const allBullets =
    lines.length > 0 &&
    lines.every((l) => l.startsWith("- ") || l.startsWith("• "));

  if (allBullets) {
    return (
      <ul key={key} className="space-y-2 pl-1">
        {lines.map((line, lIdx) => (
          <li
            key={lIdx}
            className="flex items-start gap-2.5 text-[15px] sm:text-[15.5px] leading-[1.68] text-[#4A3C37]"
          >
            <span className="mt-2.5 h-1.5 w-1.5 rounded-full bg-[#A8432E] shrink-0" />
            <span>{renderInlineEmphasis(line.replace(/^[-•]\s+/, ""))}</span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <p
      key={key}
      className="text-[15px] sm:text-[15.5px] leading-[1.72] text-[#4A3C37] whitespace-pre-line"
    >
      {renderInlineEmphasis(lines.join("\n"))}
    </p>
  );
}

function renderFormattedRichText(content: string) {
  const blocks = content
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className="space-y-3">
      {blocks.map((block, bIdx) => {
        const lines = block
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean);
        if (lines.length === 0) return null;

        const first = lines[0];
        if (first.startsWith("## ") || first.startsWith("### ")) {
          const isH5 = first.startsWith("### ");
          const headingText = first.slice(isH5 ? 4 : 3).trim();
          const restLines = lines.slice(1);
          const headingEl = isH5 ? (
            <h5
              key={`${bIdx}-h`}
              className="font-display text-[16px] font-bold text-[#211715] leading-snug pt-1.5 first:pt-0"
            >
              {renderInlineEmphasis(headingText)}
            </h5>
          ) : (
            <h4
              key={`${bIdx}-h`}
              className="font-display text-[17.5px] font-bold text-[#A8432E] leading-snug pt-2 first:pt-0 tracking-[-0.02em]"
            >
              {renderInlineEmphasis(headingText)}
            </h4>
          );

          if (restLines.length === 0) return headingEl;
          return (
            <div key={bIdx} className="space-y-1.5">
              {headingEl}
              {renderTextBlockLines(restLines, `${bIdx}-body`)}
            </div>
          );
        }

        return renderTextBlockLines(lines, bIdx);
      })}
    </div>
  );
}

function renderCustomSection(sec: TripCustomSectionDTO) {
  if (sec.style === "callout") {
    return (
      <div
        key={sec.id}
        className="glass-sunset rounded-2xl border-l-4 border-l-[#A8432E] p-5 sm:p-6 space-y-2.5"
      >
        <div className="flex items-center gap-2 pb-2.5 border-b border-[#211715]/10">
          <Info className="h-4 w-4 text-[#A8432E] shrink-0" />
          <h3 className="font-display text-[16.5px] font-bold text-[#211715]">
            {sec.title}
          </h3>
        </div>
        {renderFormattedRichText(sec.content)}
      </div>
    );
  }

  if (sec.style === "note") {
    return (
      <div
        key={sec.id}
        className="glass-sunset rounded-2xl border-l-4 border-l-[#E8A07A] p-5 sm:p-6 space-y-2"
      >
        <h3 className="font-display text-[16.5px] font-bold text-[#211715]">
          {sec.title}
        </h3>
        {renderFormattedRichText(sec.content)}
      </div>
    );
  }

  if (sec.style === "warning") {
    return (
      <div
        key={sec.id}
        className="rounded-2xl border border-amber-700/25 bg-amber-100/65 backdrop-blur-md p-5 sm:p-6 space-y-2.5"
      >
        <div className="flex items-center gap-2 pb-2.5 border-b border-amber-700/15">
          <AlertTriangle className="h-4 w-4 text-amber-800 shrink-0" />
          <h3 className="font-display text-[16.5px] font-bold text-[#211715]">
            {sec.title}
          </h3>
        </div>
        {renderFormattedRichText(sec.content)}
      </div>
    );
  }

  return (
    <GlassCard
      key={sec.id}
      variant="sunset"
      hoverLift={false}
      className="rounded-2xl p-5 sm:p-6"
    >
      <div className="relative z-10 space-y-3">
        <div className="pb-3 border-b border-[#211715]/10">
          <h3 className="font-display text-[17.5px] font-bold text-[#211715] tracking-[-0.02em]">
            {sec.title}
          </h3>
        </div>
        {renderFormattedRichText(sec.content)}
      </div>
    </GlassCard>
  );
}

export function TripDetailView({
  trip,
  related,
  brandName,
  whatsappNumber,
  bookingWhatsappNumber,
  contactEmail,
  expertAdviceAvatarUrl,
}: {
  trip: TripDTO;
  related: TripDTO[];
  brandName?: string;
  whatsappNumber?: string;
  bookingWhatsappNumber?: string;
  contactEmail?: string;
  expertAdviceAvatarUrl?: string | null;
}) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [mapLightboxOpen, setMapLightboxOpen] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [activeDayImage, setActiveDayImage] = useState<{
    src: string;
    caption: string;
  } | null>(null);
  const [activeSection, setActiveSection] = useState<string>("ai-summary");
  const [selectedDeparture, setSelectedDeparture] = useState<{
    iso: string;
    nonce: number;
  } | null>(null);
  const [openDays, setOpenDays] = useState<Set<number>>(
    () => new Set(trip.itinerary.map((_, i) => i))
  );
  const [openGuideIds, setOpenGuideIds] = useState<Set<string>>(() => {
    const initial = (trip.customSections ?? [])
      .filter((s) => s.placement === "know_before_you_go")
      .slice(0, 2)
      .map((s) => s.id);
    return new Set(initial);
  });

  useEffect(() => {
    trackViewTrip({
      slug: trip.slug,
      name: trip.name,
      price: trip.price,
      country: trip.country,
      region: trip.region,
    });
  }, [trip.slug, trip.name, trip.price, trip.country, trip.region]);

  const unit = trip.days === 1 ? "Stage" : "Day";

  const allPhotos = useMemo(() => {
    const rawList = Array.from(
      new Set([trip.image, ...(trip.gallery ?? [])].filter(Boolean))
    );
    const resolved = rawList.map((src, idx) =>
      resolveMediaUrl(src, getFallbackTripImage(idx))
    );
    return resolved.length > 0 ? resolved : [REDESIGN_MEDIA.tripKhumbu];
  }, [trip.image, trip.gallery]);

  const resolvedMapImage = trip.mapImage
    ? resolveMediaUrl(trip.mapImage, REDESIGN_MEDIA.tripKhumbu)
    : null;

  const profile = useMemo(
    () =>
      trip.itinerary.map((d) => ({
        label: d.title,
        sub: formatStageLabel(d.day, unit),
        altitude: d.altitude,
      })),
    [trip.itinerary, unit]
  );

  const avgRating = useMemo(() => {
    if (trip.reviews.length === 0) return null;
    const sum = trip.reviews.reduce((acc, r) => acc + r.rating, 0);
    return sum / trip.reviews.length;
  }, [trip.reviews]);

  const heroDisplayPrices = useMemo(
    () =>
      resolveDisplayPrices({
        priceNpr: trip.price,
        priceUsd: trip.priceUsd,
        priceEur: trip.priceEur,
        mode: trip.priceCurrencyDisplay,
      }),
    [trip.price, trip.priceUsd, trip.priceEur, trip.priceCurrencyDisplay]
  );

  const overviewCustomSections = useMemo(
    () =>
      (trip.customSections ?? []).filter((s) => s.placement === "overview"),
    [trip.customSections]
  );

  const itineraryCustomSections = useMemo(
    () =>
      (trip.customSections ?? []).filter((s) => s.placement === "itinerary"),
    [trip.customSections]
  );

  const bottomCustomSections = useMemo(
    () => (trip.customSections ?? []).filter((s) => s.placement === "bottom"),
    [trip.customSections]
  );

  const knowBeforeYouGoSections = useMemo(
    () =>
      (trip.customSections ?? []).filter(
        (s) => s.placement === "know_before_you_go"
      ),
    [trip.customSections]
  );

  const allGuidesOpen =
    knowBeforeYouGoSections.length > 0 &&
    knowBeforeYouGoSections.every((s) => openGuideIds.has(s.id));

  const toggleGuide = (id: string) => {
    setOpenGuideIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAllGuides = () => {
    if (allGuidesOpen) {
      setOpenGuideIds(new Set());
    } else {
      setOpenGuideIds(new Set(knowBeforeYouGoSections.map((s) => s.id)));
    }
  };

  const sections = useMemo(() => {
    const list: {
      id: string;
      label: string;
      icon: typeof BookOpen;
    }[] = [{ id: "ai-summary", label: "AI Summary", icon: Sparkles }];
    if (trip.highlights.length > 0) {
      list.push({ id: "highlights", label: "Highlights", icon: Star });
    }
    list.push({ id: "overview", label: "Overview", icon: BookOpen });
    if (trip.itinerary.length > 0) {
      list.push({ id: "itinerary", label: "Itinerary", icon: Clock });
    }
    if (trip.includeGroups.length > 0 || trip.includes.length > 0) {
      list.push({ id: "includes", label: "Includes", icon: CheckCircle2 });
    }
    if (trip.excludeGroups.length > 0 || trip.excludes.length > 0) {
      list.push({ id: "excludes", label: "Excludes", icon: XCircle });
    }
    list.push({ id: "cost", label: "Cost", icon: Wallet });
    if (Boolean(resolvedMapImage) || profile.length > 1) {
      list.push({ id: "map", label: "Map", icon: MapIcon });
    }
    if (knowBeforeYouGoSections.length > 0) {
      list.push({
        id: "trekking-guide",
        label: "Trekking Guide",
        icon: ShieldCheck,
      });
    }
    if (trip.gearList.length > 0 || bottomCustomSections.length > 0) {
      list.push({ id: "packing-list", label: "Packing", icon: Backpack });
    }
    if (trip.faqs.length > 0) {
      list.push({ id: "faqs", label: "FAQs", icon: HelpCircle });
    }
    list.push({
      id: "reviews",
      label: "Reviews",
      icon: MessageSquareQuote,
    });
    return list;
  }, [
    trip.highlights.length,
    trip.itinerary.length,
    trip.includeGroups.length,
    trip.includes.length,
    trip.excludeGroups.length,
    trip.excludes.length,
    resolvedMapImage,
    profile.length,
    knowBeforeYouGoSections.length,
    trip.gearList.length,
    bottomCustomSections.length,
    trip.faqs.length,
  ]);

  useEffect(() => {
    if (typeof window === "undefined" || sections.length === 0) return;

    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      {
        rootMargin: "-76px 0px -60% 0px",
        threshold: 0.05,
      }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [sections]);

  useEffect(() => {
    if (lightboxIndex === null && !mapLightboxOpen && !activeDayImage) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIndex(null);
        setMapLightboxOpen(false);
        setActiveDayImage(null);
        return;
      }
      if (lightboxIndex !== null && allPhotos.length > 1) {
        if (e.key === "ArrowLeft") {
          setLightboxIndex(
            (lightboxIndex - 1 + allPhotos.length) % allPhotos.length
          );
        } else if (e.key === "ArrowRight") {
          setLightboxIndex((lightboxIndex + 1) % allPhotos.length);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, mapLightboxOpen, activeDayImage, allPhotos.length]);

  const primaryCategorySlug = trip.categories[0] ?? "trekking";
  const heroExtraCount = Math.max(allPhotos.length - 4, 0);

  const countryLabel =
    trip.country.charAt(0).toUpperCase() + trip.country.slice(1);
  const activityLabel = formatSlugLabel(primaryCategorySlug, "category");
  const accommodationSummary =
    trip.accommodationSummary?.trim() ||
    trip.itinerary.find((d) => d.accommodation?.trim())?.accommodation?.trim() ||
    "Hotel & Mountain Lodges";
  const mealsSummary =
    trip.mealsSummary?.trim() ||
    (trip.days > 1 ? "Breakfast, Lunch & Dinner" : "Meals as per itinerary");
  const transportSummary =
    trip.transportSummary?.trim() || "Private Vehicle & Transfers";
  const startEndSummary =
    trip.start.trim().toLowerCase() === trip.end.trim().toLowerCase()
      ? trip.start
      : `${trip.start} – ${trip.end}`;
  const seasonsSummary = formatSeasonRange(trip.seasonMonths);

  const tripFacts = [
    { icon: Globe, label: "Destination", value: countryLabel },
    {
      icon: Clock,
      label: "Duration",
      value: `${trip.days} ${trip.days === 1 ? "day" : "days"}`,
    },
    { icon: Gauge, label: "Difficulty", value: trip.difficulty },
    { icon: Footprints, label: "Activity", value: activityLabel },
    {
      icon: Mountain,
      label: "Max Altitude",
      value: `${trip.maxAltitude.toLocaleString("en-US")} m`,
    },
    { icon: Users, label: "Group Size", value: `Up to ${trip.groupMax}` },
    { icon: BedDouble, label: "Accommodation", value: accommodationSummary },
    { icon: Utensils, label: "Meals", value: mealsSummary },
    { icon: Bus, label: "Transport", value: transportSummary },
    { icon: MapPin, label: "Start & End Point", value: startEndSummary },
    { icon: Sun, label: "Best Seasons", value: seasonsSummary },
  ];

  const aiSummaryResult = useMemo(() => resolveTripAiSummary(trip), [trip]);

  const weatherLoc = useMemo(() => resolveTripWeatherLocation(trip), [trip]);

  const allDaysExpanded =
    trip.itinerary.length > 0 && openDays.size >= trip.itinerary.length;

  const toggleDayOpen = (idx: number) => {
    setOpenDays((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) {
        next.delete(idx);
      } else {
        next.add(idx);
      }
      return next;
    });
  };

  const toggleAllDays = () => {
    if (allDaysExpanded) {
      setOpenDays(new Set());
    } else {
      setOpenDays(new Set(trip.itinerary.map((_, i) => i)));
    }
  };

  const jumpToDetailedDay = (idx: number) => {
    setOpenDays((prev) => {
      const next = new Set(prev);
      next.add(idx);
      return next;
    });
    const target = document.getElementById(`detailed-day-${idx}`);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const selectScheduledDeparture = (startDateIso: string) => {
    setSelectedDeparture({
      iso: startDateIso.slice(0, 10),
      nonce: Date.now(),
    });
    const bookEl = document.getElementById("book");
    if (bookEl) {
      bookEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="min-h-screen bg-[#F4E9E0] text-[#211715] font-sans">
      {/* 1. FULL-BLEED TWILIGHT / DUSK MOUNTAIN HERO */}
      <section
        id="gallery-top"
        className="relative overflow-hidden pt-28 md:pt-32 pb-12 text-[#F5EDE4]"
        style={{
          background: "linear-gradient(180deg, #2B1817 0%, #1E1315 100%)",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={allPhotos[0]}
          alt={trip.name}
          className="absolute inset-0 h-full w-full object-cover opacity-48"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(43,24,23,0.68) 0%, rgba(30,19,21,0.78) 54%, rgba(30,19,21,0.96) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/2 h-[320px] w-[760px] -translate-x-1/2 rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(ellipse, rgba(232, 160, 122, 0.25) 0%, rgba(232, 160, 122, 0) 70%)",
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1360px] px-5 sm:px-6 lg:px-8 space-y-6">
          {/* Breadcrumbs + Gallery Trigger */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav
              aria-label="Breadcrumb"
              className="text-[12px] font-medium flex flex-wrap items-center gap-2 text-[#CBB9B0]"
            >
              <Link href="/" className="hover:text-[#E8A07A] transition-colors">
                Home
              </Link>
              <span className="opacity-40">/</span>
              <Link
                href="/destinations"
                className="hover:text-[#E8A07A] transition-colors"
              >
                Destinations
              </Link>
              <span className="opacity-40">/</span>
              <Link
                href={`/destinations/country/${encodeURIComponent(
                  trip.country
                )}`}
                className="hover:text-[#E8A07A] transition-colors"
              >
                {countryLabel}
              </Link>
              <span className="opacity-40">/</span>
              {trip.region ? (
                <Link
                  href={`/destinations/region/${encodeURIComponent(
                    trip.region
                  )}`}
                  className="text-[#E8A07A] font-semibold hover:underline"
                >
                  {formatSlugLabel(trip.region, "region")}
                </Link>
              ) : (
                <Link
                  href={`/destinations/category/${encodeURIComponent(
                    primaryCategorySlug
                  )}`}
                  className="text-[#E8A07A] font-semibold hover:underline"
                >
                  {activityLabel}
                </Link>
              )}
            </nav>

            <div className="flex flex-wrap items-center gap-2">
              {avgRating !== null && (
                <a
                  href="#reviews"
                  className="glass-dusk inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[#F5EDE4] hover:border-[#E8A07A]/50 transition-colors"
                >
                  <Star className="h-3.5 w-3.5 fill-[#E8A07A] text-[#E8A07A]" />
                  <span className="tabular-meta">{avgRating.toFixed(1)}</span>
                  <span className="font-normal text-[#CBB9B0]">
                    ({trip.reviews.length}{" "}
                    {trip.reviews.length === 1 ? "review" : "reviews"})
                  </span>
                </a>
              )}

              <CompareToggleButton
                slug={trip.slug}
                variant="dusk"
                className="px-3.5 py-1.5 text-xs"
              />

              <button
                type="button"
                onClick={() => setLightboxIndex(0)}
                className="glass-dusk inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#F5EDE4] hover:bg-white/15 transition-colors cursor-pointer"
              >
                <Camera className="h-3.5 w-3.5 text-[#E8A07A]" />
                <span>All Photos ({allPhotos.length})</span>
              </button>
            </div>
          </div>

          {/* Title & Tagline */}
          <div className="max-w-3xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="glass-dusk inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#E8A07A]">
                <MapPin className="h-3.5 w-3.5" />
                {trip.area}
              </span>
              {trip.badge && (
                <span className="inline-flex items-center rounded-full bg-[#A8432E] px-3 py-1 text-[11px] font-semibold text-[#FFF8F2]">
                  {trip.badge}
                </span>
              )}
            </div>

            <h1 className="font-display text-[clamp(2rem,4vw,3.1rem)] font-bold text-[#F5EDE4] tracking-[-0.03em] leading-[1.06]">
              {trip.name}
            </h1>

            <p className="max-w-2xl text-[15.5px] sm:text-[16.5px] text-[#F5EDE4]/82 leading-[1.68]">
              {trip.tagline}
            </p>
          </div>

          {/* Quick Stats Liquid Glass Strip */}
          <div className="glass-dusk rounded-2xl grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/12">
            <div className="px-4 py-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#CBB9B0]">
                Duration
              </p>
              <p className="font-display tabular-meta text-[18px] font-bold text-[#F5EDE4] mt-0.5">
                {trip.days} {trip.days === 1 ? "Day" : "Days"}
              </p>
            </div>
            <div className="px-4 py-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#CBB9B0]">
                Max Altitude
              </p>
              <p className="font-display tabular-meta text-[18px] font-bold text-[#F5EDE4] mt-0.5">
                {trip.maxAltitude.toLocaleString("en-US")} m
              </p>
            </div>
            <div className="px-4 py-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#CBB9B0]">
                Difficulty
              </p>
              <p className="font-display text-[18px] font-bold text-[#F5EDE4] mt-0.5 truncate">
                {trip.difficulty}
              </p>
            </div>
            <div className="px-4 py-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#CBB9B0]">
                {trip.priceDisplayMode === "HIDDEN"
                  ? "Pricing"
                  : trip.priceDisplayMode === "STARTING_FROM"
                    ? "Starting From"
                    : "Per Person"}
              </p>
              <div className="mt-0.5">
                {trip.priceDisplayMode === "HIDDEN" ? (
                  <p className="font-display tabular-meta text-[18px] font-bold text-[#E8A07A] truncate">
                    On Request
                  </p>
                ) : (
                  <TripPriceDisplay
                    trip={trip}
                    variant="dusk"
                    showInlineSwitcher={true}
                    priceClassName="font-display tabular-meta text-[18px] font-bold text-[#E8A07A]"
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* GALLERY LIGHTBOX MODAL */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#1E1315]/95 p-4 backdrop-blur-xl"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            aria-label="Close gallery"
            onClick={() => setLightboxIndex(null)}
            className="absolute right-5 top-5 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#A8432E] hover:border-[#A8432E] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          {allPhotos.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous image"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex(
                    (lightboxIndex - 1 + allPhotos.length) % allPhotos.length
                  );
                }}
                className="absolute left-4 sm:left-8 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#A8432E] hover:border-[#A8432E] transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next image"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex + 1) % allPhotos.length);
                }}
                className="absolute right-4 sm:right-8 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#A8432E] hover:border-[#A8432E] transition-colors cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div
            className="max-w-5xl w-full flex flex-col items-center space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={allPhotos[lightboxIndex]}
              alt={`${trip.name} — photo ${lightboxIndex + 1}`}
              className="max-h-[72vh] w-auto max-w-full rounded-2xl border border-white/15 object-contain shadow-2xl"
            />

            <div className="flex items-center justify-between w-full max-w-lg px-2 text-xs text-[#F5EDE4]/85">
              <span className="truncate font-medium">{trip.name}</span>
              <span className="tabular-meta text-[#E8A07A] font-semibold shrink-0">
                Photo {lightboxIndex + 1} of {allPhotos.length}
              </span>
            </div>

            {allPhotos.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto max-w-full py-1 px-2">
                {allPhotos.map((src, idx) => (
                  <button
                    key={`${src}-${idx}`}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className={`relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-all cursor-pointer ${
                      idx === lightboxIndex
                        ? "border-[#E8A07A] scale-105"
                        : "border-white/15 opacity-55 hover:opacity-100"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={`Thumbnail ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ROUTE MAP LIGHTBOX MODAL */}
      {mapLightboxOpen && resolvedMapImage && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#1E1315]/95 p-4 backdrop-blur-xl"
          onClick={() => setMapLightboxOpen(false)}
        >
          <button
            type="button"
            aria-label="Close map"
            onClick={() => setMapLightboxOpen(false)}
            className="absolute right-5 top-5 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#A8432E] hover:border-[#A8432E] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          <div
            className="max-w-6xl w-full flex flex-col items-center space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={resolvedMapImage}
              alt={`${trip.name} route map`}
              className="max-h-[82vh] w-auto max-w-full rounded-2xl border border-white/15 bg-white object-contain shadow-2xl"
            />
            <p className="text-xs font-medium text-[#F5EDE4]/85">
              {trip.name} — Trail &amp; Altitude Map
            </p>
          </div>
        </div>
      )}

      {/* DAY PHOTO LIGHTBOX MODAL */}
      {activeDayImage && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#1E1315]/95 p-4 backdrop-blur-xl"
          onClick={() => setActiveDayImage(null)}
        >
          <button
            type="button"
            aria-label="Close day photo"
            onClick={() => setActiveDayImage(null)}
            className="absolute right-5 top-5 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#A8432E] hover:border-[#A8432E] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          <div
            className="max-w-5xl w-full flex flex-col items-center space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeDayImage.src}
              alt={activeDayImage.caption}
              className="max-h-[82vh] w-auto max-w-full rounded-2xl border border-white/15 bg-white object-contain shadow-2xl"
            />
            <p className="text-xs sm:text-sm font-medium text-[#F5EDE4]/90 text-center">
              {activeDayImage.caption}
            </p>
          </div>
        </div>
      )}

      {/* 2. STICKY LIQUID GLASS SECTION JUMP BAR */}
      <div className="sticky top-0 z-40 border-b border-white/75 bg-[#F4E9E0]/92 backdrop-blur-xl shadow-[0_8px_24px_-12px_rgba(33,23,21,0.14)]">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-2 min-[1360px]:gap-4 px-5 sm:px-6 lg:px-8">
          <div
            data-trip-section-nav="true"
            className="flex min-w-0 flex-1 items-center gap-0.5 min-[1360px]:gap-1 overflow-x-auto py-2.5 pr-4 lg:pr-0 no-scrollbar [mask-image:linear-gradient(to_right,black_0%,black_92%,transparent_100%)] lg:[mask-image:none]"
          >
            {sections.map((s) => {
              const isActive = activeSection === s.id;
              const NavIcon = s.icon;
              return (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveSection(s.id);
                    if (typeof window === "undefined") return;
                    const targetEl = document.getElementById(s.id);
                    const targetTop = targetEl
                      ? Math.max(
                          0,
                          Math.round(
                            window.scrollY +
                              targetEl.getBoundingClientRect().top -
                              72
                          )
                        )
                      : window.scrollY;
                    window.dispatchEvent(
                      new CustomEvent("ft:trip-tab-nav", {
                        detail: { targetTop },
                      })
                    );
                    if (targetEl) {
                      window.scrollTo({ top: targetTop, behavior: "smooth" });
                    }
                    if (window.location.hash !== `#${s.id}`) {
                      window.history.replaceState(null, "", `#${s.id}`);
                    }
                  }}
                  className={`inline-flex items-center gap-1 min-[1360px]:gap-1.5 whitespace-nowrap rounded-full px-2 min-[1360px]:px-2.5 py-1.5 text-[13px] font-medium transition-all ${
                    isActive
                      ? "bg-[#A8432E] text-[#FFF8F2] font-semibold shadow-xs"
                      : "text-[#4A3C37] hover:bg-white/65 hover:text-[#211715]"
                  }`}
                >
                  <NavIcon className="h-3 w-3 min-[1360px]:h-3.5 min-[1360px]:w-3.5 shrink-0 opacity-85" />
                  <span>{s.label}</span>
                </a>
              );
            })}
          </div>

          <div className="ml-auto flex items-center gap-2 shrink-0 py-1.5">
            <div className="hidden sm:block">
              <LanguageSwitcher variant="compact" />
            </div>
            <a
              href="#book"
              className="whitespace-nowrap rounded-full bg-[#A8432E] hover:bg-[#8C3422] px-3.5 py-1.5 text-xs font-semibold text-[#FFF8F2] lg:hidden transition-colors"
            >
              Book Now
            </a>
          </div>
        </div>
      </div>

      {/* 3. MAIN 2-COLUMN CONTENT BODY */}
      <div className="relative overflow-x-clip">
        <TopographicContours corners={["bottom-left", "top-right"]} />

        <div className="relative z-10 mx-auto grid max-w-[1360px] gap-6 xl:gap-7 px-5 sm:px-6 lg:px-8 py-10 lg:grid-cols-[minmax(0,1fr)_356px]">
          <div className="min-w-0 space-y-6">
            {/* INTERACTIVE PHOTO GALLERY STRIP */}
            {allPhotos.length > 1 && (
              <div className="glass-sunset rounded-3xl p-2.5">
                <div
                  className={`grid gap-2 overflow-hidden rounded-2xl ${
                    allPhotos.length >= 4
                      ? "grid-cols-2 sm:grid-cols-4 h-[148px] sm:h-[164px]"
                      : allPhotos.length === 3
                        ? "grid-cols-3 h-[160px]"
                        : "grid-cols-2 h-[180px]"
                  }`}
                >
                  {allPhotos.slice(0, 4).map((src, idx) => (
                    <button
                      key={`${src}-${idx}`}
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      className="relative h-full w-full overflow-hidden group cursor-pointer bg-[#2B1817]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={src}
                        alt={`${trip.name} gallery photo ${idx + 1}`}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      {idx === 3 && heroExtraCount > 0 && (
                        <span className="absolute inset-0 bg-[#1E1315]/55 flex items-center justify-center">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1E1315]/75 border border-white/25 px-3 py-1 text-xs font-semibold text-[#F5EDE4] backdrop-blur-md">
                            <Images className="h-3.5 w-3.5 text-[#E8A07A]" />
                            <span>+{heroExtraCount} photos</span>
                          </span>
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* SECTION 1: AI SUMMARY */}
            <section id="ai-summary" className="scroll-mt-20">
              <GlassCard
                variant="sunset"
                hoverLift={false}
                className="rounded-3xl p-6 sm:p-7"
              >
                <div className="relative z-10 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[#211715]/10">
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#A8432E]/12 border border-[#A8432E]/25 text-[#A8432E]">
                        <Sparkles className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-[11.5px] font-semibold uppercase tracking-[0.11em] text-[#A8432E]">
                          AI Package Summary
                        </p>
                        <h2 className="font-display text-[24.5px] font-bold tracking-[-0.025em] text-[#211715] mt-0.5 leading-tight">
                          AI Summary
                        </h2>
                      </div>
                    </div>
                    <span className="rounded-full border border-white/80 bg-white/60 px-3 py-1 text-[12px] font-semibold text-[#4A3C37]">
                      {trip.area}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="tabular-meta inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/65 px-3 py-1 text-[12px] font-semibold text-[#211715]">
                      <Clock className="h-3.5 w-3.5 text-[#A8432E]" />
                      {trip.days} {trip.days === 1 ? "Day" : "Days"}
                    </span>
                    <span className="tabular-meta inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/65 px-3 py-1 text-[12px] font-semibold text-[#211715]">
                      <Mountain className="h-3.5 w-3.5 text-[#A8432E]" />
                      {trip.maxAltitude.toLocaleString("en-US")} m Max
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/65 px-3 py-1 text-[12px] font-semibold text-[#211715]">
                      <Gauge className="h-3.5 w-3.5 text-[#A8432E]" />
                      {trip.difficulty}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/65 px-3 py-1 text-[12px] font-semibold text-[#211715]">
                      <Sun className="h-3.5 w-3.5 text-[#A8432E]" />
                      {seasonsSummary}
                    </span>
                  </div>

                  {renderFormattedRichText(aiSummaryResult.text)}
                </div>
              </GlassCard>
            </section>

            {/* SECTION 2: TRIP FACTS GRID + LIVE MOUNTAIN WEATHER */}
            <section aria-label="Trip facts and mountain weather">
              <GlassCard
                variant="sunset"
                hoverLift={false}
                className="rounded-3xl p-6 sm:p-7"
              >
                <div className="relative z-10 space-y-4">
                  <div className="pb-3 border-b border-[#211715]/10">
                    <p className="text-[11.5px] font-semibold uppercase tracking-[0.11em] text-[#A8432E]">
                      Key Specifications
                    </p>
                    <h2 className="font-display text-[20.5px] font-bold tracking-[-0.02em] text-[#211715] mt-0.5">
                      Trip Facts &amp; Live Conditions
                    </h2>
                  </div>

                  <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-5 gap-y-4">
                    {tripFacts.map((fact) => (
                      <div
                        key={fact.label}
                        className="flex items-start gap-2.5 min-w-0"
                      >
                        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/70 border border-white/85 text-[#A8432E]">
                          <fact.icon className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0">
                          <dt className="text-[12.5px] font-medium text-[#78655E] leading-snug">
                            {fact.label}
                          </dt>
                          <dd className="tabular-meta mt-0.5 text-[14.5px] font-semibold text-[#211715] leading-snug break-words">
                            {fact.value}
                          </dd>
                        </div>
                      </div>
                    ))}
                  </dl>

                  <TripWeatherWidget
                    locationLabel={weatherLoc.label}
                    maxAltitude={trip.maxAltitude}
                    lat={weatherLoc.lat}
                    lon={weatherLoc.lon}
                    query={weatherLoc.query}
                    country={weatherLoc.country}
                  />
                </div>
              </GlassCard>
            </section>

            {/* SECTION 3: TRIP HIGHLIGHTS */}
            {trip.highlights.length > 0 && (
              <section id="highlights" className="scroll-mt-20">
                <GlassCard
                  variant="sunset"
                  hoverLift={false}
                  className="rounded-3xl p-6 sm:p-7"
                >
                  <div className="relative z-10 space-y-4">
                    <div className="flex items-center gap-2.5 pb-3.5 border-b border-[#211715]/10">
                      <Sparkles className="h-4.5 w-4.5 text-[#A8432E] shrink-0" />
                      <h2 className="font-display text-[24.5px] font-bold tracking-[-0.025em] text-[#211715]">
                        Trip Highlights
                      </h2>
                    </div>

                    <ul className="space-y-3">
                      {trip.highlights.map((h, i) => {
                        const parts = splitHighlight(h);
                        return (
                          <li
                            key={`${h}-${i}`}
                            className="flex items-start gap-3"
                          >
                            <span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#A8432E]/12 text-[#A8432E]">
                              <Check className="h-3 w-3" />
                            </span>
                            <p className="text-[15px] leading-[1.65] text-[#4A3C37]">
                              {parts.title ? (
                                <>
                                  <strong className="font-semibold text-[#211715]">
                                    {parts.title}:
                                  </strong>{" "}
                                  {parts.body}
                                </>
                              ) : (
                                parts.body
                              )}
                            </p>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </GlassCard>
              </section>
            )}

            {/* SECTION 4: OVERVIEW (Moved below Trip Highlights) */}
            <section id="overview" className="scroll-mt-20">
              <GlassCard
                variant="sunset"
                hoverLift={false}
                className="rounded-3xl p-6 sm:p-7"
              >
                <div className="relative z-10 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[#211715]/10">
                    <div>
                      <p className="text-[11.5px] font-semibold uppercase tracking-[0.11em] text-[#A8432E]">
                        Expedition Briefing
                      </p>
                      <h2 className="font-display text-[24.5px] font-bold tracking-[-0.025em] text-[#211715] mt-0.5">
                        Overview
                      </h2>
                    </div>
                    <span className="rounded-full border border-white/80 bg-white/60 px-3 py-1 text-[12px] font-semibold text-[#4A3C37]">
                      {trip.area}
                    </span>
                  </div>
                  {renderFormattedRichText(trip.overview)}
                </div>
              </GlassCard>
            </section>

            {/* ADMIN CUSTOM SECTIONS: OVERVIEW PLACEMENT */}
            {overviewCustomSections.map(renderCustomSection)}

            {/* SECTION 4: SHORT ITINERARY + DETAILED ACCORDION */}
            {trip.itinerary.length > 0 && (
              <section id="itinerary" className="scroll-mt-20 space-y-6">
                {/* Day-to-Day Short Itinerary */}
                <GlassCard
                  variant="sunset"
                  hoverLift={false}
                  className="rounded-3xl p-6 sm:p-7"
                >
                  <div className="relative z-10 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[#211715]/10">
                      <div className="flex items-center gap-2.5">
                        <Mountain className="h-4.5 w-4.5 text-[#A8432E] shrink-0" />
                        <h2 className="font-display text-[24.5px] font-bold tracking-[-0.025em] text-[#211715]">
                          Day-to-Day Short Itinerary
                        </h2>
                      </div>
                      <span className="tabular-meta rounded-full border border-white/80 bg-white/65 px-3 py-1 text-[12.5px] font-semibold text-[#A8432E]">
                        {trip.itinerary.length}{" "}
                        {trip.itinerary.length === 1 ? "stage" : "days"}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {trip.itinerary.map((d, idx) => (
                        <button
                          key={`short-${d.day}-${idx}`}
                          type="button"
                          onClick={() => jumpToDetailedDay(idx)}
                          className="w-full text-left rounded-xl border border-white/80 bg-white/50 hover:bg-white/85 hover:border-[#A8432E]/35 transition-all px-4 py-2.5 grid grid-cols-1 sm:grid-cols-[88px_minmax(0,1fr)_88px_86px] items-center gap-1.5 sm:gap-0 cursor-pointer"
                        >
                          <span className="tabular-meta text-[13px] font-bold text-[#A8432E] sm:pr-3 sm:border-r sm:border-[#211715]/10">
                            {formatPaddedStageLabel(d.day, unit)}
                          </span>
                          <span className="text-[14px] font-semibold text-[#211715] sm:px-3.5 leading-snug">
                            {d.title}
                          </span>
                          <span className="tabular-meta text-[12.5px] font-medium text-[#78655E] sm:px-3 sm:border-l sm:border-[#211715]/10">
                            {d.altitude > 0
                              ? `${d.altitude.toLocaleString("en-US")}m`
                              : "—"}
                          </span>
                          <span className="tabular-meta text-[12.5px] font-medium text-[#78655E] sm:pl-3 sm:border-l sm:border-[#211715]/10">
                            {d.durationHrs?.trim() || "—"}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </GlassCard>

                {/* Admin Custom Sections between Short & Detailed Itinerary */}
                {itineraryCustomSections.map(renderCustomSection)}

                {/* Detailed Itinerary Accordions */}
                <GlassCard
                  variant="sunset"
                  hoverLift={false}
                  className="rounded-3xl p-6 sm:p-7"
                >
                  <div className="relative z-10 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[#211715]/10">
                      <h2 className="font-display text-[24.5px] font-bold tracking-[-0.025em] text-[#211715]">
                        Detailed Itinerary
                      </h2>
                      <button
                        type="button"
                        onClick={toggleAllDays}
                        className="rounded-full border border-white/80 bg-white/65 hover:border-[#A8432E]/45 hover:text-[#A8432E] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#4A3C37] transition-colors cursor-pointer"
                      >
                        {allDaysExpanded ? "Collapse All" : "Expand All"}
                      </button>
                    </div>

                    {trip.itineraryIntro && (
                      <div className="rounded-2xl border border-white/80 bg-white/50 p-4">
                        {renderFormattedRichText(trip.itineraryIntro)}
                      </div>
                    )}

                    <div className="space-y-3">
                      {trip.itinerary.map((d, idx) => {
                        const isOpen = openDays.has(idx);
                        const isPeak =
                          d.altitude === trip.maxAltitude && d.altitude > 0;
                        const prevAlt =
                          idx > 0
                            ? trip.itinerary[idx - 1]!.altitude
                            : d.altitude;
                        const delta = d.altitude - prevAlt;

                        const daySpecs: Array<{
                          icon: typeof Mountain;
                          label: string;
                          value: string;
                        }> = [];
                        if (d.altitude > 0) {
                          const deltaLabel =
                            idx > 0 && delta !== 0
                              ? ` (${delta > 0 ? `+${delta}` : delta}m)`
                              : "";
                          daySpecs.push({
                            icon: Mountain,
                            label: "Max Altitude",
                            value: `${d.altitude.toLocaleString("en-US")} m${deltaLabel}`,
                          });
                        }
                        if (d.durationHrs?.trim()) {
                          daySpecs.push({
                            icon: Clock,
                            label: "Duration",
                            value: d.durationHrs.trim(),
                          });
                        }
                        if (d.transport?.trim()) {
                          daySpecs.push({
                            icon: Bus,
                            label: "Transport",
                            value: d.transport.trim(),
                          });
                        }
                        if (d.meals?.trim()) {
                          daySpecs.push({
                            icon: Utensils,
                            label: "Meals",
                            value: d.meals.trim(),
                          });
                        }
                        if (d.accommodation?.trim()) {
                          daySpecs.push({
                            icon: BedDouble,
                            label: "Accommodation",
                            value: d.accommodation.trim(),
                          });
                        }
                        if (
                          d.distanceKm !== null &&
                          d.distanceKm !== undefined
                        ) {
                          daySpecs.push({
                            icon: Footprints,
                            label: "Distance",
                            value: `${d.distanceKm} km`,
                          });
                        }

                        const guideLabelText = d.guideLabel?.trim();
                        const guideHref = d.guideUrl?.trim();
                        const isExternalGuide = Boolean(
                          guideHref && /^https?:\/\//i.test(guideHref)
                        );
                        const dayImgSrc = d.image
                          ? resolveMediaUrl(d.image, getFallbackTripImage(idx))
                          : null;

                        return (
                          <div
                            key={`detail-${d.day}-${idx}`}
                            id={`detailed-day-${idx}`}
                            className={`scroll-mt-20 rounded-2xl border transition-all ${
                              isOpen
                                ? "border-[#A8432E]/30 bg-white/75 shadow-xs"
                                : "border-white/80 bg-white/45 hover:bg-white/70"
                            }`}
                          >
                            <button
                              type="button"
                              aria-expanded={isOpen}
                              onClick={() => toggleDayOpen(idx)}
                              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
                            >
                              <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                                <span
                                  className={`tabular-meta rounded-full px-2.5 py-0.5 text-[11.5px] font-bold shrink-0 ${
                                    isPeak
                                      ? "bg-[#A8432E] text-[#FFF8F2]"
                                      : "bg-[#A8432E]/12 text-[#A8432E]"
                                  }`}
                                >
                                  {formatPaddedStageLabel(d.day, unit)}
                                </span>
                                <h3 className="font-display text-[16px] font-bold text-[#211715] leading-snug">
                                  {d.title}
                                </h3>
                              </div>

                              <ChevronDown
                                className={`h-4 w-4 shrink-0 text-[#78655E] transition-transform duration-200 ${
                                  isOpen ? "rotate-180 text-[#A8432E]" : ""
                                }`}
                              />
                            </button>

                            {isOpen && (
                              <div className="px-4 pb-5 pt-3 border-t border-[#211715]/8 space-y-3.5">
                                {guideLabelText &&
                                  (guideHref ? (
                                    isExternalGuide ? (
                                      <a
                                        href={guideHref}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 rounded-full border border-[#A8432E]/25 bg-[#A8432E]/8 px-3 py-1 text-[12px] font-semibold text-[#A8432E] hover:bg-[#A8432E]/15 transition-colors"
                                      >
                                        <Info className="h-3 w-3 shrink-0" />
                                        <span>{guideLabelText}</span>
                                        <ArrowUpRight className="h-3 w-3 shrink-0" />
                                      </a>
                                    ) : (
                                      <Link
                                        href={guideHref}
                                        className="inline-flex items-center gap-1.5 rounded-full border border-[#A8432E]/25 bg-[#A8432E]/8 px-3 py-1 text-[12px] font-semibold text-[#A8432E] hover:bg-[#A8432E]/15 transition-colors"
                                      >
                                        <Info className="h-3 w-3 shrink-0" />
                                        <span>{guideLabelText}</span>
                                        <ArrowUpRight className="h-3 w-3 shrink-0" />
                                      </Link>
                                    )
                                  ) : (
                                    <div className="inline-flex items-center gap-1.5 rounded-full border border-[#A8432E]/25 bg-[#A8432E]/8 px-3 py-1 text-[12px] font-semibold text-[#A8432E]">
                                      <Info className="h-3 w-3 shrink-0" />
                                      <span>{guideLabelText}</span>
                                    </div>
                                  ))}

                                {daySpecs.length > 0 && (
                                  <div className="border-y border-[#211715]/8 py-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
                                    {daySpecs.map((spec) => (
                                      <div
                                        key={spec.label}
                                        className="flex items-center gap-2.5 min-w-0"
                                      >
                                        <div className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/80 border border-white text-[#A8432E]">
                                          <spec.icon className="h-3.5 w-3.5" />
                                        </div>
                                        <div className="min-w-0">
                                          <p className="text-[11.5px] font-semibold text-[#78655E] leading-tight">
                                            {spec.label}
                                          </p>
                                          <p className="tabular-meta text-[14px] font-semibold text-[#211715] leading-snug mt-0.5 break-words">
                                            {spec.value}
                                          </p>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                {d.note ? (
                                  renderFormattedRichText(d.note)
                                ) : (
                                  <p className="text-[14.5px] text-[#4A3C37] leading-relaxed">
                                    Guided stage following our acclimatization
                                    schedule along {trip.area}.
                                  </p>
                                )}

                                {dayImgSrc && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setActiveDayImage({
                                        src: dayImgSrc,
                                        caption: `${formatPaddedStageLabel(
                                          d.day,
                                          unit
                                        )} — ${d.title}`,
                                      })
                                    }
                                    className="block rounded-2xl overflow-hidden border border-white/80 max-w-[360px] w-full aspect-[16/10] relative group cursor-pointer focus:outline-none shadow-xs"
                                  >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={dayImgSrc}
                                      alt={`${formatPaddedStageLabel(
                                        d.day,
                                        unit
                                      )} — ${d.title}`}
                                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                    />
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </GlassCard>
              </section>
            )}

            {/* SECTION 5: INCLUDES */}
            {(trip.includeGroups.length > 0 || trip.includes.length > 0) && (
              <section id="includes" className="scroll-mt-20">
                <GlassCard
                  variant="sunset"
                  hoverLift={false}
                  className="rounded-3xl p-6 sm:p-7"
                >
                  <div className="relative z-10 space-y-4">
                    <div className="flex items-center gap-2.5 pb-3.5 border-b border-[#211715]/10">
                      <span className="grid h-7 w-7 place-items-center rounded-full bg-emerald-700 text-white shrink-0">
                        <Check className="h-4 w-4" />
                      </span>
                      <h2 className="font-display text-[24.5px] font-bold tracking-[-0.025em] text-[#211715]">
                        What&apos;s Included
                      </h2>
                    </div>

                    {trip.includeGroups.length > 0 ? (
                      <div className="space-y-3">
                        {trip.includeGroups.map((grp) => (
                          <div
                            key={grp.id}
                            className="rounded-2xl border border-white/80 bg-white/50 p-4 space-y-2.5"
                          >
                            <div className="flex items-center gap-2.5 border-b border-[#211715]/8 pb-2">
                              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-emerald-700/12 text-emerald-800">
                                <ServiceGroupIcon
                                  icon={grp.icon}
                                  className="h-3.5 w-3.5"
                                />
                              </span>
                              <h3 className="font-display text-[15.5px] font-bold text-[#211715]">
                                {grp.title}
                              </h3>
                            </div>

                            {grp.subtitle && (
                              <p className="text-[12.5px] font-medium text-[#78655E]">
                                {grp.subtitle}
                              </p>
                            )}

                            <ul className="space-y-1.5">
                              {grp.items.map((item, idx) => (
                                <li
                                  key={`${grp.id}-${idx}`}
                                  className="flex items-start gap-2 text-[14.5px] text-[#4A3C37] leading-relaxed"
                                >
                                  <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <ul className="grid gap-2.5 sm:grid-cols-2">
                        {trip.includes.map((x, idx) => (
                          <li
                            key={`${x}-${idx}`}
                            className="flex items-start gap-2 text-[14.5px] text-[#4A3C37] leading-relaxed"
                          >
                            <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                            <span>{x}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </GlassCard>
              </section>
            )}

            {/* SECTION 6: EXCLUDES */}
            {(trip.excludeGroups.length > 0 || trip.excludes.length > 0) && (
              <section id="excludes" className="scroll-mt-20">
                <GlassCard
                  variant="sunset"
                  hoverLift={false}
                  className="rounded-3xl p-6 sm:p-7"
                >
                  <div className="relative z-10 space-y-4">
                    <div className="flex items-center gap-2.5 pb-3.5 border-b border-[#211715]/10">
                      <span className="grid h-7 w-7 place-items-center rounded-full bg-[#A8432E]/12 border border-[#A8432E]/25 text-[#A8432E] shrink-0">
                        <X className="h-4 w-4" />
                      </span>
                      <h2 className="font-display text-[24.5px] font-bold tracking-[-0.025em] text-[#211715]">
                        What&apos;s Excluded
                      </h2>
                    </div>

                    {trip.excludeGroups.length > 0 ? (
                      <div className="grid gap-4 sm:grid-cols-2">
                        {trip.excludeGroups.map((grp) => (
                          <div
                            key={grp.id}
                            className="border-l-2 border-[#A8432E]/30 pl-4 space-y-2"
                          >
                            <h3 className="font-display text-[15.5px] font-bold text-[#211715]">
                              {grp.title}
                            </h3>
                            {grp.subtitle && (
                              <p className="text-[12.5px] font-medium text-[#78655E]">
                                {grp.subtitle}
                              </p>
                            )}
                            <ul className="space-y-1.5">
                              {grp.items.map((item, idx) => (
                                <li
                                  key={`${grp.id}-${idx}`}
                                  className="flex items-start gap-2 text-[14.5px] text-[#4A3C37] leading-relaxed"
                                >
                                  <X className="mt-1 h-3.5 w-3.5 shrink-0 text-[#A8432E]" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <ul className="grid gap-2.5 sm:grid-cols-2">
                        {trip.excludes.map((x, idx) => (
                          <li
                            key={`${x}-${idx}`}
                            className="flex items-start gap-2 text-[14.5px] text-[#4A3C37] leading-relaxed"
                          >
                            <X className="mt-1 h-3.5 w-3.5 shrink-0 text-[#A8432E]" />
                            <span>{x}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </GlassCard>
              </section>
            )}

            {/* SECTION 7: TRIP COST & GROUP DEPARTURES */}
            <section id="cost" className="scroll-mt-20">
              <GlassCard
                variant="sunset"
                hoverLift={false}
                className="rounded-3xl p-6 sm:p-7"
              >
                <div className="relative z-10 space-y-5">
                  <div className="flex flex-wrap items-end justify-between gap-4 pb-3.5 border-b border-[#211715]/10">
                    <div className="flex items-center gap-2.5">
                      <Wallet className="h-4.5 w-4.5 text-[#A8432E] shrink-0" />
                      <h2 className="font-display text-[24.5px] font-bold tracking-[-0.025em] text-[#211715]">
                        Cost &amp; Group Departures
                      </h2>
                    </div>

                    <div className="text-right">
                      {trip.priceDisplayMode === "HIDDEN" ? (
                        <>
                          <p className="text-[11.5px] font-medium text-[#78655E]">
                            Custom Quote
                          </p>
                          <span className="font-display text-[18.5px] font-bold text-[#A8432E]">
                            Price on Request
                          </span>
                        </>
                      ) : (
                        <>
                          <p className="text-[11.5px] font-medium text-[#78655E]">
                            {trip.priceDisplayMode === "STARTING_FROM"
                              ? "Starting from · Per person"
                              : "Price per person"}
                          </p>
                          <div className="flex flex-wrap items-baseline gap-x-2 justify-end">
                            <span className="font-display tabular-meta text-[20.5px] font-bold text-[#A8432E]">
                              {heroDisplayPrices[0]?.formatted}
                            </span>
                            {heroDisplayPrices.length > 1 && (
                              <span className="tabular-meta text-[12.5px] font-medium text-[#78655E]">
                                ·{" "}
                                {heroDisplayPrices
                                  .slice(1)
                                  .map((p) => p.formatted)
                                  .join(" · ")}
                              </span>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3 rounded-2xl border border-white/80 bg-white/50 p-4">
                    <div>
                      <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#78655E]">
                        Group Size
                      </p>
                      <p className="tabular-meta mt-0.5 text-[14.5px] font-bold text-[#211715]">
                        Up to {trip.groupMax} travellers
                      </p>
                    </div>
                    <div>
                      <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#78655E]">
                        Private Trips
                      </p>
                      <p className="mt-0.5 text-[14.5px] font-bold text-[#211715]">
                        Available any date
                      </p>
                    </div>
                    <div>
                      <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#78655E]">
                        Transparency
                      </p>
                      <p className="mt-0.5 text-[14.5px] font-bold text-emerald-800">
                        All permits &amp; fees incl.
                      </p>
                    </div>
                  </div>

                  {trip.priceDisplayMode !== "HIDDEN" &&
                    trip.priceTiers.length > 0 && (
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-[#A8432E] shrink-0" />
                          <h3 className="font-display text-[16px] font-bold text-[#211715]">
                            Group Price Breakdown
                          </h3>
                        </div>

                        <div className="rounded-2xl border border-white/80 overflow-hidden bg-white/55">
                          <div className="bg-white/70 border-b border-[#211715]/8 px-4 py-2.5 grid grid-cols-2 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#A8432E]">
                            <span>Group Size</span>
                            <span>Price Per Person</span>
                          </div>
                          <div className="divide-y divide-[#211715]/8">
                            {trip.priceTiers.map((tier) => {
                              const tierPrices = resolveDisplayPrices({
                                priceNpr: tier.price,
                                priceUsd:
                                  tier.priceUsd ??
                                  scaleCurrencyPrice(
                                    trip.price,
                                    tier.price,
                                    trip.priceUsd
                                  ),
                                priceEur:
                                  tier.priceEur ??
                                  scaleCurrencyPrice(
                                    trip.price,
                                    tier.price,
                                    trip.priceEur
                                  ),
                                mode: trip.priceCurrencyDisplay,
                              });
                              return (
                                <div
                                  key={tier.id}
                                  className="px-4 py-2.5 grid grid-cols-2 items-center text-[14px] hover:bg-white/75 transition-colors"
                                >
                                  <span className="font-medium text-[#211715]">
                                    {formatPriceTierLabel(tier)}
                                  </span>
                                  <span className="tabular-meta font-bold text-[#A8432E]">
                                    {formatDisplayPricesInline(
                                      tierPrices,
                                      " · "
                                    )}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}

                  {trip.departures.length > 0 ? (
                    <div className="space-y-2.5">
                      <h3 className="font-display text-[16px] font-bold text-[#211715]">
                        Scheduled Group Dates ({trip.departures.length})
                      </h3>

                      <div className="divide-y divide-[#211715]/8 rounded-2xl border border-white/80 overflow-hidden bg-white/55">
                        {trip.departures.map((dep) => {
                          const seatsLeft = Math.max(
                            dep.seatsTotal - dep.seatsBooked,
                            0
                          );
                          const isClosed =
                            dep.status === "SOLD_OUT" ||
                            dep.status === "CANCELLED" ||
                            seatsLeft === 0;
                          const effectivePrice =
                            dep.priceOverride ?? trip.price;

                          return (
                            <div
                              key={dep.id}
                              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 hover:bg-white/75 transition-colors"
                            >
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="tabular-meta text-[14px] font-bold text-[#211715]">
                                    {formatShortDate(dep.startDate)}
                                    {dep.endDate
                                      ? ` → ${formatShortDate(dep.endDate)}`
                                      : ""}
                                  </span>
                                  <span
                                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${departureStatusStyle(
                                      dep.status
                                    )}`}
                                  >
                                    {dep.status.replace("_", " ")}
                                  </span>
                                </div>
                                <p className="text-[12.5px] text-[#78655E]">
                                  {isClosed
                                    ? "No spots available"
                                    : `${seatsLeft} of ${dep.seatsTotal} spots open`}
                                  {dep.notes ? ` · ${dep.notes}` : ""}
                                </p>
                              </div>

                              <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                                <div className="text-left sm:text-right">
                                  {trip.priceDisplayMode === "HIDDEN" ? (
                                    <span className="text-[14px] font-bold text-[#A8432E]">
                                      Custom quote
                                    </span>
                                  ) : (
                                    <span className="tabular-meta text-[15px] font-bold text-[#A8432E]">
                                      {formatDisplayPricesInline(
                                        resolveDisplayPrices({
                                          priceNpr: effectivePrice,
                                          priceUsd: scaleCurrencyPrice(
                                            trip.price,
                                            effectivePrice,
                                            trip.priceUsd
                                          ),
                                          priceEur: scaleCurrencyPrice(
                                            trip.price,
                                            effectivePrice,
                                            trip.priceEur
                                          ),
                                          mode: trip.priceCurrencyDisplay,
                                        }),
                                        " · "
                                      )}
                                    </span>
                                  )}
                                </div>

                                {isClosed ? (
                                  <span className="rounded-full border border-[#211715]/12 bg-[#211715]/5 px-3.5 py-1.5 text-[12.5px] font-medium text-[#78655E]">
                                    Full
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      selectScheduledDeparture(dep.startDate)
                                    }
                                    className="rounded-full bg-[#A8432E] hover:bg-[#8C3422] px-4 py-1.5 text-[12.5px] font-semibold text-[#FFF8F2] transition-colors cursor-pointer"
                                  >
                                    Select Date
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-dashed border-[#A8432E]/30 bg-white/45 p-4">
                      <div>
                        <p className="font-display text-[15px] font-bold text-[#211715]">
                          Flexible Private &amp; Custom Departures
                        </p>
                        <p className="text-[12.5px] text-[#4A3C37] mt-0.5">
                          Pick any preferred start date directly in the booking
                          calendar on the right.
                        </p>
                      </div>
                      <a
                        href="#book"
                        className="shrink-0 rounded-full bg-[#A8432E] hover:bg-[#8C3422] px-4 py-2 text-[12.5px] font-semibold text-[#FFF8F2] transition-colors"
                      >
                        Select Date →
                      </a>
                    </div>
                  )}
                </div>
              </GlassCard>
            </section>

            {/* SECTION 8: ROUTE MAP & ELEVATION PROFILE */}
            {(Boolean(resolvedMapImage) || profile.length > 1) && (
              <section id="map" className="scroll-mt-20">
                <GlassCard
                  variant="sunset"
                  hoverLift={false}
                  className="rounded-3xl p-6 sm:p-7"
                >
                  <div className="relative z-10 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[#211715]/10">
                      <div className="flex items-center gap-2.5">
                        <MapIcon className="h-4.5 w-4.5 text-[#A8432E] shrink-0" />
                        <h2 className="font-display text-[24.5px] font-bold tracking-[-0.025em] text-[#211715]">
                          Route Map &amp; Elevation Profile
                        </h2>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {trip.videoUrl && (
                          <a
                            href={trip.videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#A8432E]/30 bg-white/65 px-3 py-1.5 text-[12.5px] font-semibold text-[#A8432E] hover:bg-[#A8432E] hover:text-[#FFF8F2] transition-colors"
                          >
                            <PlayCircle className="h-3.5 w-3.5" />
                            <span>Watch Route Video</span>
                            <ArrowUpRight className="h-3 w-3" />
                          </a>
                        )}
                        <div className="tabular-meta rounded-full border border-white/80 bg-white/70 px-3 py-1.5 text-[12.5px] font-semibold text-[#A8432E]">
                          Max: {trip.maxAltitude.toLocaleString("en-US")} m
                        </div>
                      </div>
                    </div>

                    {resolvedMapImage && (
                      <div className="relative overflow-hidden rounded-2xl border border-white/80 bg-white/55">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={resolvedMapImage}
                          alt={`${trip.name} route map`}
                          className="w-full max-h-[430px] object-contain mx-auto cursor-pointer"
                          onClick={() => setMapLightboxOpen(true)}
                        />
                        <button
                          type="button"
                          onClick={() => setMapLightboxOpen(true)}
                          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-[#2B1817]/85 hover:bg-[#A8432E] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#F5EDE4] transition-colors cursor-pointer backdrop-blur-md"
                        >
                          <Expand className="h-3.5 w-3.5" />
                          <span>Expand Map</span>
                        </button>
                      </div>
                    )}

                    {profile.length > 1 && (
                      <div className="pt-2">
                        <ElevationProfile
                          points={profile}
                          height={215}
                          showLabels={profile.length <= 8}
                          animateKey={trip.slug}
                        />
                        <p className="mt-3 text-[12.5px] text-[#78655E] text-center border-t border-[#211715]/8 pt-3">
                          Hover or tap along the route profile to inspect daily
                          camp elevations
                        </p>
                      </div>
                    )}
                  </div>
                </GlassCard>
              </section>
            )}

            {/* SECTION 9: TREKKING ESSENTIALS & PREPARATION GUIDE */}
            {knowBeforeYouGoSections.length > 0 && (
              <section
                id="trekking-guide"
                data-trip-guide="true"
                className="scroll-mt-20"
              >
                <GlassCard
                  variant="sunset"
                  hoverLift={false}
                  className="rounded-3xl p-6 sm:p-7"
                >
                  <div className="relative z-10 space-y-5">
                    <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#211715]/10">
                      <div>
                        <p className="text-[11.5px] font-semibold uppercase tracking-[0.11em] text-[#A8432E]">
                          Know Before You Go
                        </p>
                        <h2 className="font-display text-[24.5px] font-bold tracking-[-0.025em] text-[#211715] mt-0.5">
                          Trekking Essentials &amp; Preparation Guide
                        </h2>
                        <p className="mt-1 text-[14px] text-[#78655E]">
                          Difficulty, best season, accommodation, meals,
                          transport, permits, altitude &amp; safety
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={toggleAllGuides}
                        className="rounded-full border border-white/80 bg-white/65 hover:bg-[#A8432E] hover:border-[#A8432E] hover:text-[#FFF8F2] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#4A3C37] transition-colors cursor-pointer shrink-0"
                      >
                        {allGuidesOpen ? "Collapse All" : "Expand All"}
                      </button>
                    </div>

                    <div className="space-y-3">
                      {knowBeforeYouGoSections.map((sec) => {
                        const isOpen = openGuideIds.has(sec.id);
                        return (
                          <div
                            key={sec.id}
                            className={`rounded-2xl border transition-all overflow-hidden ${
                              isOpen
                                ? "border-[#A8432E]/30 bg-white/75"
                                : "border-white/80 bg-white/45 hover:bg-white/70"
                            }`}
                          >
                            <button
                              type="button"
                              aria-expanded={isOpen}
                              onClick={() => toggleGuide(sec.id)}
                              className="flex w-full items-center justify-between gap-3.5 px-4 py-3.5 text-left cursor-pointer transition-colors"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span
                                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl transition-colors ${
                                    isOpen
                                      ? "bg-[#A8432E] text-[#FFF8F2]"
                                      : "bg-white/80 text-[#A8432E] border border-white"
                                  }`}
                                >
                                  <GuideTopicIcon
                                    title={sec.title}
                                    className="h-4 w-4"
                                  />
                                </span>
                                <h3 className="font-display text-[16.5px] font-bold text-[#211715] leading-snug">
                                  {sec.title}
                                </h3>
                              </div>
                              <ChevronDown
                                className={`h-4 w-4 shrink-0 text-[#78655E] transition-transform ${
                                  isOpen ? "rotate-180 text-[#A8432E]" : ""
                                }`}
                              />
                            </button>

                            {isOpen && (
                              <div className="border-t border-[#211715]/8 px-4 sm:px-5 pb-5 pt-3.5">
                                {renderFormattedRichText(sec.content)}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </GlassCard>
              </section>
            )}

            {/* SECTION 10: PACKING LIST & ESSENTIAL GEAR */}
            {(trip.gearList.length > 0 || bottomCustomSections.length > 0) && (
              <section
                id="packing-list"
                data-trip-packing="true"
                className="scroll-mt-20 space-y-6"
              >
                {trip.gearList.length > 0 && (
                  <GlassCard
                    variant="sunset"
                    hoverLift={false}
                    className="rounded-3xl p-6 sm:p-7"
                  >
                    <div className="relative z-10 space-y-5">
                      <div className="flex items-center gap-3 pb-4 border-b border-[#211715]/10">
                        <span className="grid h-9 w-9 place-items-center rounded-2xl bg-[#A8432E] text-[#FFF8F2] shrink-0">
                          <ShieldAlert className="h-4.5 w-4.5" />
                        </span>
                        <div>
                          <h2 className="font-display text-[24.5px] font-bold tracking-[-0.025em] text-[#211715]">
                            Packing List &amp; Essential Gear
                          </h2>
                          <p className="text-[12.5px] text-[#78655E] mt-0.5">
                            {trip.gearList.length} recommended essentials for{" "}
                            {trip.name}
                          </p>
                        </div>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {trip.gearList.map((item, idx) => (
                          <div
                            key={`${item}-${idx}`}
                            className="flex items-start gap-3 rounded-2xl border border-white/80 bg-white/50 p-3.5"
                          >
                            <span className="tabular-meta flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#A8432E]/12 text-[12.5px] font-bold text-[#A8432E]">
                              {idx + 1}
                            </span>
                            <p className="text-[14.5px] text-[#4A3C37] leading-relaxed">
                              {item}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </GlassCard>
                )}

                {bottomCustomSections.map(renderCustomSection)}
              </section>
            )}

            {/* SECTION 11: FREQUENTLY ASKED QUESTIONS */}
            {trip.faqs.length > 0 && (
              <section id="faqs" data-trip-faqs="true" className="scroll-mt-20">
                <GlassCard
                  variant="sunset"
                  hoverLift={false}
                  className="rounded-3xl p-6 sm:p-7"
                >
                  <div className="relative z-10 space-y-5">
                    <div className="flex items-center gap-3 pb-4 border-b border-[#211715]/10">
                      <span className="grid h-9 w-9 place-items-center rounded-2xl bg-[#A8432E]/12 text-[#A8432E] shrink-0">
                        <HelpCircle className="h-4.5 w-4.5" />
                      </span>
                      <h2 className="font-display text-[24.5px] font-bold tracking-[-0.025em] text-[#211715]">
                        Frequently Asked Questions
                      </h2>
                    </div>
                    <div className="space-y-3">
                      {trip.faqs.map((faq) => (
                        <details
                          key={faq.id}
                          className="group rounded-2xl border border-white/80 bg-white/50 p-4 sm:p-5 transition-all open:bg-white/80 open:border-[#A8432E]/30"
                        >
                          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-[16px] sm:text-[17px] font-bold text-[#211715] leading-snug">
                            <span>{faq.question}</span>
                            <span className="text-lg font-bold text-[#A8432E] transition-transform duration-200 group-open:rotate-45 shrink-0 leading-none">
                              +
                            </span>
                          </summary>
                          <p className="mt-3 text-[15px] text-[#4A3C37] leading-[1.68] border-t border-[#211715]/8 pt-3 whitespace-pre-line">
                            {faq.answer}
                          </p>
                        </details>
                      ))}
                    </div>
                  </div>
                </GlassCard>
              </section>
            )}

            {/* SECTION 12: TRAVELLER REVIEWS */}
            <section
              id="reviews"
              data-trip-reviews="true"
              className="scroll-mt-20"
            >
              <GlassCard
                variant="sunset"
                hoverLift={false}
                className="rounded-3xl p-6 sm:p-7"
              >
                <div className="relative z-10 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#211715]/10">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="font-display text-[24.5px] font-bold tracking-[-0.025em] text-[#211715]">
                        Traveller Reviews
                      </h2>
                      {avgRating !== null && (
                        <div className="inline-flex items-center gap-1.5 rounded-full border border-white/85 bg-white/70 px-3 py-1">
                          <Star className="h-3.5 w-3.5 fill-[#D97A3E] text-[#D97A3E]" />
                          <span className="tabular-meta text-[12.5px] font-bold text-[#211715]">
                            {avgRating.toFixed(1)}
                          </span>
                          <span className="tabular-meta text-[12px] text-[#78655E]">
                            ({trip.reviews.length})
                          </span>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setReviewModalOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#A8432E] hover:bg-[#8C3422] px-4 py-2 text-[12.5px] sm:text-[13.5px] font-semibold text-[#FFF8F2] shadow-xs transition-colors cursor-pointer"
                    >
                      <PenLine className="h-3.5 w-3.5" />
                      <span>Write a Review</span>
                    </button>
                  </div>

                  {trip.reviews.length > 0 ? (
                    <div className="grid gap-4 sm:grid-cols-2">
                      {trip.reviews.map((rev) => (
                        <div
                          key={rev.id}
                          className="rounded-2xl border border-white/80 bg-white/55 p-4 sm:p-5 space-y-3 flex flex-col justify-between"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-0.5 text-[#D97A3E]">
                                {Array.from({ length: rev.rating }).map(
                                  (_, idx) => (
                                    <Star
                                      key={idx}
                                      className="h-3.5 w-3.5 fill-current"
                                    />
                                  )
                                )}
                              </div>
                              {rev.verified && (
                                <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-600/12 border border-emerald-600/25 px-2.5 py-0.5 rounded-full">
                                  Verified Guest
                                </span>
                              )}
                            </div>
                            {rev.title && (
                              <h3 className="font-display text-[15.5px] font-bold text-[#211715] leading-snug">
                                {rev.title}
                              </h3>
                            )}
                            <p className="text-[14px] text-[#4A3C37] leading-relaxed">
                              {rev.comment}
                            </p>
                          </div>
                          <p className="text-[12px] text-[#78655E] pt-2.5 border-t border-[#211715]/8">
                            <strong className="font-semibold text-[#211715]">
                              {rev.authorName}
                            </strong>
                            {rev.authorCountry ? ` · ${rev.authorCountry}` : ""}
                            {rev.tripDate
                              ? ` · ${formatShortDate(rev.tripDate)}`
                              : ""}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-[#A8432E]/30 bg-white/45 px-6 py-8 text-center space-y-3.5">
                      <p className="text-[14.5px] text-[#4A3C37] max-w-md mx-auto leading-relaxed">
                        No reviews yet for{" "}
                        <span className="font-semibold text-[#211715]">
                          {trip.name}
                        </span>
                        . Completed this adventure with our team? Share your
                        rating and story.
                      </p>
                      <button
                        type="button"
                        onClick={() => setReviewModalOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#A8432E]/35 bg-white/75 hover:bg-[#A8432E] hover:text-[#FFF8F2] px-5 py-2 text-[12.5px] sm:text-[13.5px] font-semibold text-[#A8432E] transition-colors cursor-pointer"
                      >
                        <PenLine className="h-3.5 w-3.5" />
                        <span>Be the First to Review</span>
                      </button>
                    </div>
                  )}
                </div>
              </GlassCard>
            </section>
          </div>

          {/* RIGHT SIDEBAR: Sticky Booking Panel */}
          <aside className="lg:sticky lg:top-[68px] lg:self-start">
            <BookingPanel
              trip={trip}
              brandName={brandName}
              whatsappNumber={whatsappNumber}
              bookingWhatsappNumber={bookingWhatsappNumber}
              contactEmail={contactEmail}
              expertAdviceAvatarUrl={expertAdviceAvatarUrl}
              externalDateIso={selectedDeparture?.iso}
              externalDateNonce={selectedDeparture?.nonce}
            />
          </aside>
        </div>
      </div>

      {/* WRITE A REVIEW MODAL */}
      <WriteReviewModal
        open={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        tripSlug={trip.slug}
        tripName={trip.name}
      />

      {/* 4. SIMILAR / RELATED JOURNEYS */}
      {related.length > 0 && (
        <section className="bg-gradient-to-b from-[#ECDDD2]/70 via-[#ECDDD2]/55 via-75% to-[#F4E9E0] border-t border-[#211715]/8 py-14 md:py-16">
          <div className="mx-auto max-w-[1360px] px-5 sm:px-6 lg:px-8">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#A8432E]">
                  Keep Exploring
                </p>
                <h2 className="mt-1 font-display text-2xl sm:text-[28px] font-bold tracking-[-0.025em] text-[#211715]">
                  Similar Expeditions You May Like
                </h2>
              </div>
              <Link
                href="/destinations"
                className="glass-sunset rounded-full px-4 py-2 text-[13px] font-semibold text-[#211715] hover:text-[#A8432E] transition-colors shrink-0"
              >
                View All Trips →
              </Link>
            </div>
            <div className="grid gap-5 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {related.slice(0, 3).map((t, i) => (
                <TripCard key={t.slug} trip={t} index={i} variant="showcase" />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
