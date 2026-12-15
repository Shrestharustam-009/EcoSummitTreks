"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  Loader2,
  MessageCircle,
  Star,
} from "lucide-react";
import GlassCard from "@/components/storefront/GlassCard";
import type {
  GoogleReviewsPayloadDTO,
  HomepageConfigDTO,
} from "@/lib/types";
import {
  cleanEyebrow,
  formatMonthYear,
  type RedesignTripCardDTO,
  type RedesignTripReviewDTO,
} from "./types";

interface NormalizedReviewItem {
  id: string;
  quote: string;
  authorName: string;
  attribution: string;
  rating: number;
}

export default function ReviewsAndBookingSection({
  config,
  tripReviews,
  googleData,
  trips,
  whatsappNumber,
}: {
  config: HomepageConfigDTO;
  tripReviews: RedesignTripReviewDTO[];
  googleData: GoogleReviewsPayloadDTO | null;
  trips: RedesignTripCardDTO[];
  whatsappNumber: string;
}) {
  const showcase = config.reviewsShowcaseConfig;
  const showReviewsColumn = config.reviewsEnabled !== false;
  const showGoogleTab = config.googleReviewsEnabled !== false;

  const websiteReviewItems = useMemo<NormalizedReviewItem[]>(() => {
    const selectedIds = showcase.selectedTripReviewIds ?? [];
    const adminVisible: NormalizedReviewItem[] = (config.reviewsAdminItems ?? [])
      .filter((r) => r.visible !== false)
      .map((r) => ({
        id: r.id,
        quote: r.comment,
        authorName: r.authorName,
        attribution: [r.tripName, r.authorOrigin, r.dateLabel]
          .filter(Boolean)
          .join(" · "),
        rating: r.rating,
      }));

    if (tripReviews.length > 0) {
      const byId = new Map(tripReviews.map((r) => [r.id, r]));
      const chosen =
        selectedIds.length > 0
          ? selectedIds
              .map((id) => byId.get(id))
              .filter((r): r is RedesignTripReviewDTO => Boolean(r))
          : tripReviews;
      const source = chosen.length > 0 ? chosen : tripReviews;
      const tripItems: NormalizedReviewItem[] = source.map((r) => ({
        id: r.id,
        quote: r.comment,
        authorName: r.authorName,
        attribution: [
          r.tripName,
          r.authorCountry,
          formatMonthYear(r.tripDate || r.createdAt),
        ]
          .filter(Boolean)
          .join(" · "),
        rating: r.rating,
      }));
      // When admin explicitly picked trip reviews, honor that exact curation;
      // otherwise append any visible admin-curated testimonials too.
      if (selectedIds.length > 0 || adminVisible.length === 0) {
        return tripItems;
      }
      const seenQuotes = new Set(tripItems.map((i) => i.quote.trim().toLowerCase()));
      const extraAdmin = adminVisible.filter(
        (a) => !seenQuotes.has(a.quote.trim().toLowerCase())
      );
      return [...tripItems, ...extraAdmin];
    }

    return adminVisible;
  }, [
    tripReviews,
    showcase.selectedTripReviewIds,
    config.reviewsAdminItems,
  ]);

  const googleReviewItems = useMemo<NormalizedReviewItem[]>(() => {
    const allGoogle =
      googleData?.reviews && googleData.reviews.length > 0
        ? googleData.reviews
        : config.googleReviewsItems ?? [];
    const selectedIds = showcase.selectedGoogleReviewIds ?? [];
    const byId = new Map(allGoogle.map((r) => [r.id, r]));
    const chosen =
      selectedIds.length > 0
        ? selectedIds
            .map((id) => byId.get(id))
            .filter((r): r is (typeof allGoogle)[number] => Boolean(r))
        : allGoogle;
    const source = chosen.length > 0 ? chosen : allGoogle;
    return source.map((r) => ({
      id: r.id,
      quote: r.comment,
      authorName: r.authorName,
      attribution: `Google Review · ${r.relativeTime}`,
      rating: r.rating,
    }));
  }, [
    googleData,
    config.googleReviewsItems,
    showcase.selectedGoogleReviewIds,
  ]);

  const [reviewTab, setReviewTab] = useState<"website" | "google">(
    websiteReviewItems.length > 0 || !showGoogleTab ? "website" : "google"
  );
  const effectiveReviewTab: "website" | "google" = showGoogleTab
    ? reviewTab
    : "website";
  const [hoveredTab, setHoveredTab] = useState<"website" | "google" | null>(
    null
  );
  const [tabBubble, setTabBubble] = useState<{
    left: number;
    width: number;
    opacity: number;
  }>({ left: 0, width: 0, opacity: 0 });
  const [reviewIndex, setReviewIndex] = useState(0);

  const tabRefs = useRef<Record<"website" | "google", HTMLButtonElement | null>>({
    website: null,
    google: null,
  });

  const targetReviewTab = showGoogleTab
    ? (hoveredTab ?? effectiveReviewTab)
    : "website";

  const syncReviewBubble = useCallback(() => {
    const el = tabRefs.current[targetReviewTab];
    if (!el) return;
    setTabBubble({
      left: el.offsetLeft,
      width: el.offsetWidth,
      opacity: 1,
    });
  }, [targetReviewTab]);

  useEffect(() => {
    syncReviewBubble();
    const raf = requestAnimationFrame(syncReviewBubble);
    window.addEventListener("resize", syncReviewBubble);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", syncReviewBubble);
    };
  }, [syncReviewBubble]);

  const activeReviews =
    effectiveReviewTab === "website" ? websiteReviewItems : googleReviewItems;
  const safeIndex =
    activeReviews.length > 0 ? reviewIndex % activeReviews.length : 0;
  const currentReview = activeReviews[safeIndex] ?? null;

  // Direct Booking Form State
  const [tripSlug, setTripSlug] = useState(trips[0]?.slug ?? "");
  const [departureDate, setDepartureDate] = useState("");
  const [travellers, setTravellers] = useState("2");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  const ratingScore =
    googleData?.rating ?? config.googleReviewsRating ?? 4.9;
  const ratingCount =
    googleData?.totalCount ?? config.googleReviewsTotalCount ?? 128;

  const cleanWhatsapp =
    whatsappNumber.replace(/[^0-9]/g, "") || "9779800000000";
  const selectedTripObj = trips.find((t) => t.slug === tripSlug);
  const whatsappUrl = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
    selectedTripObj
      ? `Hello, I would like to inquire about ${selectedTripObj.name}.`
      : "Hello, I would like to plan a Himalayan trek."
  )}`;

  function switchReviewTab(nextTab: "website" | "google") {
    setReviewTab(nextTab);
    setReviewIndex(0);
  }

  function stepReview(delta: -1 | 1) {
    if (activeReviews.length <= 1) return;
    setReviewIndex((prev) => {
      const len = activeReviews.length;
      return (prev + delta + len) % len;
    });
  }

  async function handleBookingSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");

    if (!tripSlug) {
      setErrorMsg("Please select an expedition route.");
      return;
    }
    if (name.trim().length < 2) {
      setErrorMsg("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    const parsedTravellers = Number.parseInt(travellers, 10);
    if (
      !Number.isFinite(parsedTravellers) ||
      parsedTravellers < 1 ||
      parsedTravellers > 30
    ) {
      setErrorMsg("Travellers count must be between 1 and 30.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tripSlug,
          departureDate: departureDate || null,
          isCustomDate: true,
          travellers: parsedTravellers,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || null,
          notes: notes.trim() || null,
          sourcePage: "/",
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        reference?: string;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.reference) {
        setErrorMsg(
          json.error || "Unable to submit booking request right now."
        );
        return;
      }
      setConfirmedRef(json.reference);
      setNotes("");
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-white/80 bg-white/62 px-3 py-2 text-[13.5px] text-[#15201B] placeholder:text-[#62746A]/75 backdrop-blur-md focus:border-[#2D634E] focus:bg-white/88 focus:outline-none transition-colors";

  return (
    <section
      id="reviews-booking"
      className="relative z-[2] w-full border-t border-[#15201B]/8 bg-[#EDF1EC] py-14 md:py-20"
    >
      <div className="mx-auto max-w-[1160px] px-6 lg:px-10">
        <div
          data-reveal-block
          className={
            showReviewsColumn
              ? "grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10"
              : "mx-auto max-w-xl"
          }
        >
          {/* Left 6 cols: Curated Reviews */}
          {showReviewsColumn && (
          <div className="lg:col-span-6 space-y-5">
            <div className="space-y-3">
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                {cleanEyebrow(config.reviewsEyebrow, "Traveler Reviews")}
              </p>

              <h2
                data-reveal-heading
                className="font-display text-[clamp(1.75rem,2.6vw,2.35rem)] font-bold leading-[1.12] tracking-[-0.028em] text-[#15201B]"
              >
                {config.reviewsTitle || "What Our Trekkers Say"}
              </h2>

              {config.reviewsSubtitle && (
                <p className="text-[14px] leading-[1.65] text-[#3A4A42]">
                  {config.reviewsSubtitle}
                </p>
              )}

              {/* Compact Sliding Liquid Glass Bubble Tab Switcher + Verified Rating Pill */}
              <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                {showGoogleTab && (
                  <div
                    role="tablist"
                    aria-label="Review source"
                    onMouseLeave={() => setHoveredTab(null)}
                    className="glass-sunset relative inline-flex items-center gap-0.5 rounded-full p-1"
                  >
                    <span
                      aria-hidden="true"
                      data-reviews-glass-bubble
                      className="pointer-events-none absolute top-1 bottom-1 rounded-full bg-white/65 border border-white/85 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_4px_14px_rgba(21, 32, 27,0.08)] backdrop-blur-md transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      style={{
                        left: `${tabBubble.left}px`,
                        width: `${tabBubble.width}px`,
                        opacity: tabBubble.opacity,
                      }}
                    />
                    <button
                      ref={(el) => {
                        tabRefs.current.website = el;
                      }}
                      type="button"
                      role="tab"
                      aria-selected={effectiveReviewTab === "website"}
                      onClick={() => switchReviewTab("website")}
                      onMouseEnter={() => setHoveredTab("website")}
                      className={`relative z-10 whitespace-nowrap rounded-full px-3.5 py-1 text-[12px] font-semibold transition-colors cursor-pointer ${
                        targetReviewTab === "website"
                          ? "text-[#15201B]"
                          : "text-[#3A4A42] hover:text-[#15201B]"
                      }`}
                    >
                      {config.reviewsAdminTitle?.trim() || "Website Reviews"}
                    </button>
                    <button
                      ref={(el) => {
                        tabRefs.current.google = el;
                      }}
                      type="button"
                      role="tab"
                      aria-selected={effectiveReviewTab === "google"}
                      onClick={() => switchReviewTab("google")}
                      onMouseEnter={() => setHoveredTab("google")}
                      className={`relative z-10 whitespace-nowrap rounded-full px-3.5 py-1 text-[12px] font-semibold transition-colors cursor-pointer ${
                        targetReviewTab === "google"
                          ? "text-[#15201B]"
                          : "text-[#3A4A42] hover:text-[#15201B]"
                      }`}
                    >
                      {config.googleReviewsTitle?.trim() || "Google Reviews"}
                    </button>
                  </div>
                )}

                {showGoogleTab && (
                  <span className="glass-sunset inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-semibold text-[#15201B] tabular-meta">
                    <Star className="h-3 w-3 fill-[#2D634E] text-[#2D634E]" />
                    <span>
                      {ratingScore.toFixed(1)} · {ratingCount}+ Verified Reviews
                    </span>
                  </span>
                )}
              </div>
            </div>

            {/* Liquid Glass Pull-Quote Container */}
            <GlassCard
              variant="sunset"
              hoverLift={false}
              className="rounded-2xl p-6"
            >
              {currentReview ? (
                <div className="relative z-10 space-y-5">
                  <div className="flex items-center gap-0.5 text-[#2D634E]">
                    {Array.from({
                      length: Math.min(
                        5,
                        Math.max(1, Math.round(currentReview.rating))
                      ),
                    }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-3.5 w-3.5 fill-[#2D634E] text-[#2D634E]"
                      />
                    ))}
                  </div>

                  <blockquote className="font-display text-[19px] md:text-[21px] font-bold tracking-[-0.02em] leading-[1.42] text-[#15201B]">
                    &ldquo;{currentReview.quote}&rdquo;
                  </blockquote>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#15201B]/10 pt-4">
                    <div>
                      <div className="text-[13.5px] font-semibold text-[#15201B]">
                        {currentReview.authorName}
                      </div>
                      <div className="mt-0.5 text-[11.5px] font-medium text-[#62746A] tabular-meta">
                        {currentReview.attribution}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="tabular-meta text-[11.5px] font-semibold text-[#62746A]">
                        {safeIndex + 1} / {activeReviews.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => stepReview(-1)}
                        aria-label="Previous review"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-white/80 bg-white/60 text-[#15201B] hover:bg-white/90 hover:text-[#2D634E] transition-colors cursor-pointer"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepReview(1)}
                        aria-label="Next review"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-white/80 bg-white/60 text-[#15201B] hover:bg-white/90 hover:text-[#2D634E] transition-colors cursor-pointer"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  {showGoogleTab &&
                    effectiveReviewTab === "google" &&
                    config.googleReviewsUrl && (
                      <div className="pt-1">
                        <a
                          href={config.googleReviewsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#2D634E] hover:underline"
                        >
                          <span>Read all reviews on Google</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    )}
                </div>
              ) : (
                <p className="relative z-10 text-[14px] text-[#3A4A42]">
                  No reviews available for this source yet.
                </p>
              )}
            </GlassCard>
          </div>
          )}

          {/* Right 6 cols: Compact Direct Book Now Liquid Glass Panel */}
          <GlassCard
            variant="sunset"
            hoverLift={false}
            className={
              showReviewsColumn
                ? "lg:col-span-6 rounded-2xl p-6"
                : "rounded-2xl p-6"
            }
          >
            <div className="relative z-10 space-y-4">
              <div className="space-y-1 border-b border-[#15201B]/10 pb-3.5">
                <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                  {cleanEyebrow(showcase.bookNowEyebrow, "Direct Booking")}
                </p>
                <h3 className="font-display text-[22px] sm:text-[24px] font-bold tracking-[-0.02em] leading-tight text-[#15201B]">
                  {showcase.bookNowTitle || "Book Your Expedition"}
                </h3>
                {showcase.bookNowSubtitle && (
                  <p className="text-[12.5px] leading-relaxed text-[#62746A]">
                    {showcase.bookNowSubtitle}
                  </p>
                )}
              </div>

              {confirmedRef ? (
                <div className="space-y-3.5 rounded-xl border border-[#2D634E]/30 bg-white/75 p-5 backdrop-blur-md">
                  <div className="flex items-center gap-2 text-[#2D634E]">
                    <Check className="h-4 w-4" />
                    <span className="text-[11px] font-semibold uppercase tracking-[0.10em]">
                      Reservation Request Received
                    </span>
                  </div>
                  <p className="text-[13.5px] text-[#3A4A42] leading-relaxed">
                    Our Kathmandu expedition desk has logged your request. Your
                    reference code is:
                  </p>
                  <div className="rounded-xl border border-[#15201B]/12 bg-white/90 px-4 py-2.5 font-display text-base font-bold text-[#15201B] tabular-meta">
                    {confirmedRef}
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfirmedRef(null)}
                    className="text-xs font-semibold text-[#2D634E] hover:underline cursor-pointer"
                  >
                    Submit another request →
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleBookingSubmit}
                  noValidate
                  className="space-y-3"
                >
                  {errorMsg && (
                    <div
                      role="alert"
                      className="rounded-xl border border-rose-500/35 bg-rose-50/90 px-3 py-2 text-xs font-medium text-rose-800"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="home-booking-trip"
                      className="mb-1 block text-[11.5px] font-semibold text-[#3A4A42]"
                    >
                      Select Expedition
                    </label>
                    <select
                      id="home-booking-trip"
                      value={tripSlug}
                      onChange={(e) => setTripSlug(e.target.value)}
                      className={inputClass}
                    >
                      {trips.map((t) => (
                        <option key={t.id} value={t.slug}>
                          {t.name} ({t.days} days)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="home-booking-date"
                        className="mb-1 block text-[11.5px] font-semibold text-[#3A4A42]"
                      >
                        Preferred Date
                      </label>
                      <input
                        id="home-booking-date"
                        type="date"
                        value={departureDate}
                        onChange={(e) => setDepartureDate(e.target.value)}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="home-booking-travellers"
                        className="mb-1 block text-[11.5px] font-semibold text-[#3A4A42]"
                      >
                        Travellers
                      </label>
                      <input
                        id="home-booking-travellers"
                        type="number"
                        min={1}
                        max={30}
                        value={travellers}
                        onChange={(e) => setTravellers(e.target.value)}
                        className={`${inputClass} tabular-meta`}
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="home-booking-name"
                      className="mb-1 block text-[11.5px] font-semibold text-[#3A4A42]"
                    >
                      Full Name
                    </label>
                    <input
                      id="home-booking-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="home-booking-email"
                        className="mb-1 block text-[11.5px] font-semibold text-[#3A4A42]"
                      >
                        Email
                      </label>
                      <input
                        id="home-booking-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@domain.com"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="home-booking-phone"
                        className="mb-1 block text-[11.5px] font-semibold text-[#3A4A42]"
                      >
                        Phone / WhatsApp
                      </label>
                      <input
                        id="home-booking-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+977 98..."
                        className={`${inputClass} tabular-meta`}
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="home-booking-notes"
                      className="mb-1 block text-[11.5px] font-semibold text-[#3A4A42]"
                    >
                      Notes (Optional)
                    </label>
                    <textarea
                      id="home-booking-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Private group, helicopter return, dietary notes..."
                      className={inputClass}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#2D634E] px-5 py-2.5 text-[13px] font-semibold text-[#F1F5F2] shadow-[0_8px_20px_-6px_rgba(45, 99, 78,0.48)] hover:bg-[#214D3C] transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>
                      {submitting
                        ? "Submitting..."
                        : (showcase.bookNowCtaLabel || "Request Booking").replace(
                            /\s*→\s*$/,
                            ""
                          )}
                    </span>
                    {!submitting && <ArrowRight className="h-3.5 w-3.5" />}
                  </button>

                  <div className="pt-0.5 text-center">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#62746A] hover:text-[#2D634E] transition-colors"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>Or message our Kathmandu desk on WhatsApp →</span>
                    </a>
                  </div>
                </form>
              )}
            </div>
          </GlassCard>
        </div>
      </div>
    </section>
  );
}
