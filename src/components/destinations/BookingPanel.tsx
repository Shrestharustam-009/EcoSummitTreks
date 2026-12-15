"use client";

import Link from "next/link";
import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Mail,
  Minus,
  Mountain,
  Plus,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { TripDTO } from "@/lib/types";
import {
  bookingTotal,
  clampTravellers,
  formatDisplayPricesInline,
  resolveDisplayPrices,
  scaleCurrencyPrice,
} from "@/lib/booking";
import { resolveTierPrice } from "@/lib/weather-locations";
import {
  getStoredUtmParams,
  trackBeginBooking,
  trackCompleteBooking,
  trackGenerateLead,
  trackWhatsAppClick,
} from "@/lib/analytics";
import { isValidUploadedBrandLogo } from "@/lib/media";
import type { SupportedCurrencyCode } from "@/lib/currency";
import { useStorefrontPreferences } from "@/components/redesign/StorefrontPreferencesProvider";
import TripPriceDisplay from "@/components/redesign/TripPriceDisplay";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

const emptySubscribe = () => () => {};
let cachedClientDay: string | null = null;

function getClientDaySnapshot(): string {
  if (!cachedClientDay) {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    cachedClientDay = `${y}-${m}-${d}`;
  }
  return cachedClientDay;
}

function getServerDaySnapshot(): string | null {
  return null;
}

function getClientOriginSnapshot(): string | null {
  return typeof window !== "undefined" ? window.location.origin : null;
}

function getServerOriginSnapshot(): string | null {
  return null;
}

function toIsoDate(year: number, month0: number, day: number): string {
  return `${year}-${String(month0 + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function parseIsoParts(iso: string): { year: number; month0: number; day: number } {
  const [y, m, d] = iso.split("-").map(Number);
  return {
    year: y || 2026,
    month0: (m || 1) - 1,
    day: d || 1,
  };
}

function fmtDisplayDate(iso: string): string {
  const { year, month0, day } = parseIsoParts(iso);
  return new Date(Date.UTC(year, month0, day)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function toUtcDate(iso: string): Date {
  const { year, month0, day } = parseIsoParts(iso);
  return new Date(Date.UTC(year, month0, day));
}

export function BookingPanel({
  trip,
  brandName,
  whatsappNumber,
  bookingWhatsappNumber,
  contactEmail,
  expertAdviceAvatarUrl,
  externalDateIso,
  externalDateNonce,
}: {
  trip: TripDTO;
  brandName?: string;
  whatsappNumber?: string;
  bookingWhatsappNumber?: string;
  contactEmail?: string;
  expertAdviceAvatarUrl?: string | null;
  externalDateIso?: string | null;
  externalDateNonce?: number;
}) {
  return (
    <BookingPanelInner
      key={trip.slug}
      trip={trip}
      brandName={brandName}
      whatsappNumber={whatsappNumber}
      bookingWhatsappNumber={bookingWhatsappNumber}
      contactEmail={contactEmail}
      expertAdviceAvatarUrl={expertAdviceAvatarUrl}
      externalDateIso={externalDateIso}
      externalDateNonce={externalDateNonce}
    />
  );
}

function BookingPanelInner({
  trip,
  brandName,
  whatsappNumber,
  bookingWhatsappNumber,
  contactEmail,
  expertAdviceAvatarUrl,
  externalDateIso,
  externalDateNonce,
}: {
  trip: TripDTO;
  brandName?: string;
  whatsappNumber?: string;
  bookingWhatsappNumber?: string;
  contactEmail?: string;
  expertAdviceAvatarUrl?: string | null;
  externalDateIso?: string | null;
  externalDateNonce?: number;
}) {
  const resolvedBrand = (brandName || "").trim() || "our expedition team";
  const clientDay = useSyncExternalStore(
    emptySubscribe,
    getClientDaySnapshot,
    getServerDaySnapshot
  );
  const clientOrigin = useSyncExternalStore(
    emptySubscribe,
    getClientOriginSnapshot,
    getServerOriginSnapshot
  );

  const todayIso = clientDay ?? "2026-01-01";
  const todayParts = useMemo(() => parseIsoParts(todayIso), [todayIso]);

  const dbDepartures = useMemo(() => {
    return (trip.departures || [])
      .filter((d) => d.status !== "CANCELLED" && d.status !== "SOLD_OUT")
      .map((d) => ({
        id: d.id,
        isoDate: d.startDate.slice(0, 10),
        priceOverride: d.priceOverride ?? null,
      }));
  }, [trip.departures]);

  const [selectedDateIso, setSelectedDateIso] = useState<string | null>(null);
  const activeDateIso = selectedDateIso ?? clientDay;

  const [calendarOpen, setCalendarOpen] = useState(false);
  const [viewYear, setViewYear] = useState<number>(() => todayParts.year);
  const [viewMonth, setViewMonth] = useState<number>(() => todayParts.month0);
  const calendarContainerRef = useRef<HTMLDivElement>(null);

  const maxGroupCapacity = useMemo(
    () =>
      Math.max(
        trip.groupMax,
        ...(trip.priceTiers || []).map((t) => t.maxGroup)
      ),
    [trip.groupMax, trip.priceTiers]
  );

  const [travellers, setTravellers] = useState(() =>
    clampTravellers(1, maxGroupCapacity)
  );
  const [step, setStep] = useState<
    "quote" | "details" | "inquiry" | "done" | "inquiry_done"
  >("quote");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    notes: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState("");
  const [confirmedTotal, setConfirmedTotal] = useState<number | null>(null);

  useEffect(() => {
    if (!externalDateIso) return;
    setSelectedDateIso(externalDateIso);
    const parts = parseIsoParts(externalDateIso);
    setViewYear(parts.year);
    setViewMonth(parts.month0);
    setCalendarOpen(false);
    setStep((prev) =>
      prev === "done" || prev === "inquiry_done" ? "quote" : prev
    );
  }, [externalDateIso, externalDateNonce]);

  useEffect(() => {
    if (!calendarOpen) return;
    function handleOutside(e: MouseEvent) {
      if (
        calendarContainerRef.current &&
        !calendarContainerRef.current.contains(e.target as Node)
      ) {
        setCalendarOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setCalendarOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [calendarOpen]);

  const matchedDeparture = activeDateIso
    ? dbDepartures.find((d) => d.isoDate === activeDateIso) ?? null
    : null;
  const tierResult = useMemo(
    () => resolveTierPrice(trip.price, trip.priceTiers || [], travellers),
    [trip.price, trip.priceTiers, travellers]
  );
  const activeUnitPrice = matchedDeparture?.priceOverride ?? tierResult.price;
  const activeUnitUsd =
    matchedDeparture?.priceOverride !== null &&
    matchedDeparture?.priceOverride !== undefined
      ? scaleCurrencyPrice(trip.price, activeUnitPrice, trip.priceUsd)
      : tierResult.matchedTier
        ? tierResult.priceUsd ??
          scaleCurrencyPrice(trip.price, tierResult.price, trip.priceUsd)
        : (trip.priceUsd ?? null);
  const activeUnitEur =
    matchedDeparture?.priceOverride !== null &&
    matchedDeparture?.priceOverride !== undefined
      ? scaleCurrencyPrice(trip.price, activeUnitPrice, trip.priceEur)
      : tierResult.matchedTier
        ? tierResult.priceEur ??
          scaleCurrencyPrice(trip.price, tierResult.price, trip.priceEur)
        : (trip.priceEur ?? null);
  const hasGroupDiscount =
    !matchedDeparture?.priceOverride &&
    Boolean(tierResult.matchedTier) &&
    tierResult.price < trip.price;
  const effectiveTravellers = clampTravellers(travellers, maxGroupCapacity);
  const total = bookingTotal(activeUnitPrice, travellers, maxGroupCapacity);
  const unitDisplayPrices = useMemo(
    () =>
      resolveDisplayPrices({
        priceNpr: activeUnitPrice,
        priceUsd: activeUnitUsd,
        priceEur: activeUnitEur,
        mode: trip.priceCurrencyDisplay,
      }),
    [activeUnitPrice, activeUnitUsd, activeUnitEur, trip.priceCurrencyDisplay]
  );
  const totalDisplayPrices = useMemo(
    () =>
      resolveDisplayPrices({
        priceNpr: activeUnitPrice,
        priceUsd: activeUnitUsd,
        priceEur: activeUnitEur,
        mode: trip.priceCurrencyDisplay,
        multiplier: effectiveTravellers,
      }),
    [
      activeUnitPrice,
      activeUnitUsd,
      activeUnitEur,
      trip.priceCurrencyDisplay,
      effectiveTravellers,
    ]
  );

  const {
    currency: globalCurrency,
    currencyEpoch,
    resolvePrice,
  } = useStorefrontPreferences();
  const [panelCurrency, setPanelCurrency] =
    useState<SupportedCurrencyCode | null>(null);

  useEffect(() => {
    setPanelCurrency(null);
  }, [currencyEpoch]);

  const activePanelCurrency = panelCurrency ?? globalCurrency;

  const effectiveBookingTrip = useMemo(() => {
    const ratio =
      trip.price > 0 && activeUnitPrice !== trip.price
        ? activeUnitPrice / trip.price
        : 1;
    const scaledManual =
      ratio === 1 || !trip.currencyPrices
        ? trip.currencyPrices
        : Object.fromEntries(
            Object.entries(trip.currencyPrices).map(([k, v]) => [
              k,
              Math.max(1, Math.round(v * ratio)),
            ])
          );
    return {
      price: activeUnitPrice,
      priceUsd: activeUnitUsd,
      priceEur: activeUnitEur,
      currencyPrices: scaledManual,
      priceDisplayMode: trip.priceDisplayMode,
    };
  }, [
    trip.price,
    trip.currencyPrices,
    trip.priceDisplayMode,
    activeUnitPrice,
    activeUnitUsd,
    activeUnitEur,
  ]);

  const resolvedTotalDisplay = useMemo(
    () =>
      resolvePrice(
        effectiveBookingTrip,
        activePanelCurrency,
        effectiveTravellers
      ),
    [resolvePrice, effectiveBookingTrip, activePanelCurrency, effectiveTravellers]
  );

  const minYear = todayParts.year;
  const maxYear = todayParts.year + 3;
  const yearOptions = useMemo(
    () => [minYear, minYear + 1, minYear + 2, maxYear],
    [minYear, maxYear]
  );

  const isPrevMonthDisabled =
    viewYear < minYear ||
    (viewYear === minYear && viewMonth <= todayParts.month0);
  const isNextMonthDisabled =
    viewYear > maxYear || (viewYear === maxYear && viewMonth >= 11);

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ day: number; iso: string } | null> = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({ day, iso: toIsoDate(viewYear, viewMonth, day) });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const [avatarLoadFailed, setAvatarLoadFailed] = useState(false);
  const safeAvatarUrl = isValidUploadedBrandLogo(expertAdviceAvatarUrl)
    ? expertAdviceAvatarUrl
    : null;

  useEffect(() => {
    setAvatarLoadFailed(false);
  }, [safeAvatarUrl]);

  const displayWhatsappNumber = useMemo(() => {
    const raw = (bookingWhatsappNumber || whatsappNumber || "").trim();
    return raw || "+9779800000000";
  }, [bookingWhatsappNumber, whatsappNumber]);

  const displayContactEmail = useMemo(() => {
    const raw = (contactEmail || "").trim();
    return raw || "info@nepalsocietytreks.com";
  }, [contactEmail]);

  const cleanBookingWhatsapp = useMemo(() => {
    const raw = displayWhatsappNumber.replace(/[^0-9]/g, "");
    return raw || "9779800000000";
  }, [displayWhatsappNumber]);

  const priceMode = trip.priceDisplayMode ?? "FIXED";
  const isPriceHidden = priceMode === "HIDDEN";
  const isStartingFrom = priceMode === "STARTING_FROM";

  const whatsappHref = `https://wa.me/${cleanBookingWhatsapp}?text=${encodeURIComponent(
    `Hi ${resolvedBrand}, I have a question about ${trip.name}.`
  )}`;

  const { whatsappBookingHref, whatsappEnquiryHref, mailtoHref } = useMemo(() => {
    const countryLabel =
      trip.country.charAt(0).toUpperCase() + trip.country.slice(1);
    const dateLabel = activeDateIso
      ? fmtDisplayDate(activeDateIso)
      : "Flexible";
    const unitPriceLabel = formatDisplayPricesInline(unitDisplayPrices);
    const totalPriceLabel = formatDisplayPricesInline(totalDisplayPrices);
    const priceLine = isPriceHidden
      ? "Price: Price on Request (Please share a custom quote)"
      : isStartingFrom
        ? `Price: Starting from ${unitPriceLabel} / person (Est. Total from ${totalPriceLabel})`
        : `Price: ${unitPriceLabel} / person (Total: ${totalPriceLabel})`;
    const packageUrl = clientOrigin
      ? `${clientOrigin}/destinations/${trip.slug}`
      : `/destinations/${trip.slug}`;

    const detailLines = [
      `Package: ${trip.name}`,
      `Duration: ${trip.days} ${trip.days === 1 ? "Day" : "Days"}`,
      `Destination: ${trip.area} (${countryLabel})`,
      `Difficulty: ${trip.difficulty} | Max Altitude: ${trip.maxAltitude.toLocaleString("en-US")} m`,
      `Preferred Departure Date: ${dateLabel}`,
      `Travellers: ${travellers} ${travellers === 1 ? "person" : "people"}`,
      priceLine,
      `Package Link: ${packageUrl}`,
    ];

    const buildWhatsappUrl = (greeting: string, closing: string) =>
      `https://wa.me/${cleanBookingWhatsapp}?text=${encodeURIComponent(
        [greeting, "", ...detailLines, "", closing].join("\n")
      )}`;

    const mailSubject = `Trip Enquiry: ${trip.name}`;
    const mailBody = [
      `Hello ${resolvedBrand},`,
      "",
      "I would like to enquire about the following package:",
      "",
      ...detailLines,
      "",
      "Questions / Preferences:",
      "- ",
    ].join("\n");

    return {
      whatsappBookingHref: buildWhatsappUrl(
        `Hello ${resolvedBrand}, I would like to book the following package:`,
        "Please share availability and booking details."
      ),
      whatsappEnquiryHref: buildWhatsappUrl(
        `Hello ${resolvedBrand}, I have an enquiry about the following package:`,
        "Could you please share more details, itinerary options, and availability?"
      ),
      mailtoHref: `mailto:${displayContactEmail}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`,
    };
  }, [
    resolvedBrand,
    unitDisplayPrices,
    totalDisplayPrices,
    activeDateIso,
    cleanBookingWhatsapp,
    displayContactEmail,
    clientOrigin,
    isPriceHidden,
    isStartingFrom,
    travellers,
    trip.area,
    trip.country,
    trip.days,
    trip.difficulty,
    trip.maxAltitude,
    trip.name,
    trip.slug,
  ]);

  const handleToggleCalendar = () => {
    if (!calendarOpen) {
      const targetIso = activeDateIso ?? todayIso;
      const parts = parseIsoParts(targetIso);
      setViewYear(parts.year);
      setViewMonth(parts.month0);
    }
    setCalendarOpen((prev) => !prev);
  };

  const handlePrevMonth = () => {
    if (isPrevMonthDisabled) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (isNextMonthDisabled) return;
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleYearChange = (nextYear: number) => {
    setViewYear(nextYear);
    if (nextYear === minYear && viewMonth < todayParts.month0) {
      setViewMonth(todayParts.month0);
    }
  };

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.name || form.name.trim().length < 2) {
      errs.name = "Please enter your full name";
    }
    if (
      !form.email ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      errs.email = "Please enter a valid email address";
    }
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setErrors({});
    setSubmitError("");
    setSubmitting(true);

    const chosenUtcDate = activeDateIso ? toUtcDate(activeDateIso) : null;

    try {
      const utm = getStoredUtmParams();
      if (step === "inquiry") {
        const res = await fetch("/api/inquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "TRIP_INQUIRY",
            fullName: form.name.trim(),
            email: form.email.trim(),
            phone: form.phone.trim() || null,
            whatsapp: form.phone.trim() || null,
            routeName: trip.name,
            tripSlug: trip.slug,
            preferredDate: chosenUtcDate ? chosenUtcDate.toISOString() : null,
            groupSize: travellers,
            message: form.notes.trim() || null,
            sourcePage: `/destinations/${trip.slug}`,
            ...utm,
          }),
        });

        const json = (await res.json()) as {
          ok: boolean;
          reference?: string;
          error?: string;
        };

        if (!res.ok || !json.ok || !json.reference) {
          setSubmitError(
            json.error || "Unable to send your enquiry right now."
          );
          return;
        }

        setReference(json.reference);
        trackGenerateLead({
          leadType: "trip_inquiry",
          interest: trip.name,
          sourcePage: `/destinations/${trip.slug}`,
        });
        setStep("inquiry_done");
        return;
      }

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tripSlug: trip.slug,
          departureId: matchedDeparture?.id ?? null,
          departureDate: chosenUtcDate ? chosenUtcDate.toISOString() : null,
          isCustomDate: !matchedDeparture,
          travellers,
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || null,
          notes: form.notes.trim() || null,
          sourcePage: `/destinations/${trip.slug}`,
          ...utm,
        }),
      });

      const json = (await res.json()) as {
        ok: boolean;
        reference?: string;
        totalAmount?: number;
        error?: string;
      };

      if (!res.ok || !json.ok || !json.reference) {
        setSubmitError(
          json.error || "Unable to complete booking request right now."
        );
        return;
      }

      const finalTotal = json.totalAmount ?? total;
      setReference(json.reference);
      setConfirmedTotal(finalTotal);
      trackCompleteBooking({
        reference: json.reference,
        tripSlug: trip.slug,
        tripName: trip.name,
        totalAmount: finalTotal,
        travellers,
      });
      setStep("done");
    } catch {
      setSubmitError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      id="book"
      className="glass-sunset scroll-mt-32 rounded-3xl text-[#211715] font-sans"
    >
      {/* Top Header */}
      <div className="px-5 py-4 border-b border-[#211715]/10 flex items-center justify-between gap-3">
        <div>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.11em] text-[#A8432E]">
            Direct Booking Desk
          </p>
          <h2 className="font-display text-[18px] font-bold tracking-[-0.02em] text-[#211715] mt-0.5">
            Plan This Expedition
          </h2>
        </div>
        <span className="tabular-meta rounded-full border border-white/80 bg-white/65 px-3 py-1 text-[11.5px] font-semibold text-[#A8432E]">
          {trip.days} {trip.days === 1 ? "Day" : "Days"}
        </span>
      </div>

      {step === "quote" && (
        <div className="p-5 space-y-4">
          {/* Departure Date Calendar Picker */}
          <div ref={calendarContainerRef} className="relative">
            <label
              htmlFor="booking-departure-trigger"
              className="block text-[11px] font-semibold uppercase tracking-[0.09em] text-[#78655E] mb-1.5"
            >
              Departure Date
            </label>
            <button
              id="booking-departure-trigger"
              type="button"
              aria-expanded={calendarOpen}
              aria-haspopup="dialog"
              onClick={handleToggleCalendar}
              className={`w-full rounded-xl border bg-white/65 px-3.5 py-2.5 text-[13.5px] font-medium text-[#211715] flex items-center justify-between transition-all cursor-pointer ${
                calendarOpen
                  ? "border-[#A8432E] bg-white/85 ring-2 ring-[#A8432E]/15"
                  : "border-white/85 hover:border-[#A8432E]/45"
              }`}
            >
              <span className="tabular-meta">
                {activeDateIso ? fmtDisplayDate(activeDateIso) : "Select date"}
              </span>
              <Calendar className="h-4 w-4 text-[#A8432E] shrink-0" />
            </button>

            {calendarOpen && (
              <div
                role="dialog"
                aria-label="Choose departure date"
                className="absolute left-0 top-full mt-2 z-50 w-[296px] max-w-full rounded-2xl border border-white/85 bg-[#F4E9E0]/98 backdrop-blur-2xl p-4 shadow-[0_20px_48px_-14px_rgba(33,23,21,0.28)]"
              >
                {/* Calendar Month / Year Header */}
                <div className="flex items-center justify-between gap-1.5 mb-2.5">
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    disabled={isPrevMonthDisabled}
                    aria-label="Previous month"
                    className="grid h-7 w-7 place-items-center rounded-full text-[#4A3C37] hover:bg-white/75 hover:text-[#A8432E] disabled:opacity-30 cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  <div className="flex items-center gap-1">
                    <select
                      aria-label="Month"
                      value={viewMonth}
                      onChange={(e) => setViewMonth(Number(e.target.value))}
                      className="rounded-lg border border-transparent bg-transparent px-1.5 py-1 text-xs font-semibold text-[#211715] hover:bg-white/70 focus:border-[#A8432E] focus:outline-none cursor-pointer"
                    >
                      {MONTH_NAMES.map((name, idx) => {
                        const isPastMonth =
                          viewYear === minYear && idx < todayParts.month0;
                        return (
                          <option
                            key={name}
                            value={idx}
                            disabled={isPastMonth}
                          >
                            {name}
                          </option>
                        );
                      })}
                    </select>

                    <select
                      aria-label="Year"
                      value={viewYear}
                      onChange={(e) => handleYearChange(Number(e.target.value))}
                      className="tabular-meta rounded-lg border border-transparent bg-transparent px-1.5 py-1 text-xs font-semibold text-[#211715] hover:bg-white/70 focus:border-[#A8432E] focus:outline-none cursor-pointer"
                    >
                      {yearOptions.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={handleNextMonth}
                    disabled={isNextMonthDisabled}
                    aria-label="Next month"
                    className="grid h-7 w-7 place-items-center rounded-full text-[#4A3C37] hover:bg-white/75 hover:text-[#A8432E] disabled:opacity-30 cursor-pointer transition-colors"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                {/* Weekday Row */}
                <div className="notranslate grid grid-cols-7 gap-y-1 text-center mb-1">
                  {WEEKDAYS.map((wd) => (
                    <span
                      key={wd}
                      className="text-[11px] font-semibold text-[#78655E] py-1"
                    >
                      {wd}
                    </span>
                  ))}
                </div>

                {/* Days Grid */}
                <div className="grid grid-cols-7 gap-y-1 text-center">
                  {calendarCells.map((cell, idx) => {
                    if (!cell) {
                      return <span key={`empty-${idx}`} className="h-8" />;
                    }
                    const isPast = Boolean(clientDay && cell.iso < todayIso);
                    const isSelected = cell.iso === activeDateIso;
                    const isToday = Boolean(clientDay && cell.iso === todayIso);

                    return (
                      <button
                        key={cell.iso}
                        type="button"
                        disabled={isPast}
                        onClick={() => {
                          setSelectedDateIso(cell.iso);
                          setCalendarOpen(false);
                        }}
                        aria-label={fmtDisplayDate(cell.iso)}
                        aria-pressed={isSelected}
                        className={`tabular-meta h-8 w-8 mx-auto rounded-full text-xs transition-colors ${
                          isPast
                            ? "text-[#78655E]/35 cursor-not-allowed"
                            : isSelected
                              ? "bg-[#A8432E] text-[#FFF8F2] font-semibold shadow-xs cursor-pointer"
                              : isToday
                                ? "border border-[#A8432E]/50 text-[#A8432E] font-semibold hover:bg-[#A8432E]/10 cursor-pointer"
                                : "text-[#211715] font-medium hover:bg-white/80 hover:text-[#A8432E] cursor-pointer"
                        }`}
                      >
                        {cell.day}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Travellers Stepper + Price Per Person */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.09em] text-[#78655E] mb-1.5">
                Travellers
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Fewer travellers"
                  onClick={() =>
                    setTravellers((t) =>
                      clampTravellers(t - 1, maxGroupCapacity)
                    )
                  }
                  disabled={travellers <= 1}
                  className="grid h-8 w-8 place-items-center rounded-full border border-white/85 bg-white/65 text-[#211715] hover:border-[#A8432E]/45 hover:text-[#A8432E] disabled:opacity-35 cursor-pointer transition-colors"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span
                  className="tabular-meta grid h-8 min-w-[36px] px-2 place-items-center rounded-full border border-white/85 bg-white/80 text-xs font-bold text-[#211715]"
                  aria-live="polite"
                >
                  {travellers}
                </span>
                <button
                  type="button"
                  aria-label="More travellers"
                  onClick={() =>
                    setTravellers((t) =>
                      clampTravellers(t + 1, maxGroupCapacity)
                    )
                  }
                  disabled={travellers >= maxGroupCapacity}
                  className="grid h-8 w-8 place-items-center rounded-full border border-white/85 bg-white/65 text-[#211715] hover:border-[#A8432E]/45 hover:text-[#A8432E] disabled:opacity-35 cursor-pointer transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="text-right">
              {isPriceHidden ? (
                <>
                  <p className="font-display text-[15.5px] font-bold text-[#211715] leading-tight">
                    Price on Request
                  </p>
                  <p className="mt-0.5 text-xs text-[#78655E]">
                    Tailored Quote
                  </p>
                </>
              ) : (
                <>
                  {isStartingFrom && (
                    <p className="text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#A8432E] leading-tight mb-0.5">
                      Starting from
                    </p>
                  )}
                  <div className="flex justify-end">
                    <TripPriceDisplay
                      trip={effectiveBookingTrip}
                      variant="detail"
                      showInlineSwitcher={true}
                      selectedCurrency={activePanelCurrency}
                      onCurrencyChange={setPanelCurrency}
                      priceClassName="font-display tabular-meta text-[17px] font-bold text-[#211715] leading-tight"
                    />
                  </div>
                  <div className="mt-0.5 flex items-center justify-end gap-1.5">
                    {hasGroupDiscount && (
                      <span className="rounded-full bg-emerald-600/12 border border-emerald-600/25 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                        Group rate
                      </span>
                    )}
                    <p className="text-[11.5px] text-[#78655E]">Per person</p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Total Row */}
          {!isPriceHidden && (
            <div className="border-t border-[#211715]/10 pt-3.5 flex items-baseline justify-between gap-3">
              <span className="text-[13px] font-medium text-[#4A3C37]">
                {isStartingFrom ? "Est. Starting Total" : "Estimated Total"}
              </span>
              <div className="text-right">
                <span className="font-display tabular-meta block text-[20px] font-bold text-[#A8432E]">
                  {resolvedTotalDisplay.formatted}
                </span>
                <span className="tabular-meta block text-[11px] font-medium text-[#78655E]">
                  {effectiveTravellers}{" "}
                  {effectiveTravellers === 1 ? "traveller" : "travellers"} ·{" "}
                  {resolvedTotalDisplay.currency}
                </span>
              </div>
            </div>
          )}

          {/* Primary Online Booking CTA */}
          <button
            type="button"
            onClick={() => {
              setCalendarOpen(false);
              setErrors({});
              setSubmitError("");
              trackBeginBooking({
                slug: trip.slug,
                name: trip.name,
                totalAmount: isPriceHidden ? 0 : total,
                travellers,
              });
              setStep("details");
            }}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#A8432E] hover:bg-[#8C3422] px-4 py-3 text-[13.5px] font-semibold text-[#FFF8F2] transition-colors shadow-sm cursor-pointer"
          >
            <span>Request Booking →</span>
          </button>

          {/* Direct WhatsApp Booking & Enquiry Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <a
              href={whatsappBookingHref}
              target="_blank"
              rel="noopener noreferrer"
              data-whatsapp-book-now="true"
              onClick={() => {
                setCalendarOpen(false);
                trackBeginBooking({
                  slug: trip.slug,
                  name: trip.name,
                  totalAmount: isPriceHidden ? 0 : total,
                  travellers,
                });
                trackWhatsAppClick(`booking_now_${trip.slug}`);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/85 bg-white/65 hover:bg-white/90 px-3 py-2 text-[12px] font-semibold text-[#211715] transition-colors cursor-pointer"
            >
              <WhatsAppIcon className="h-3.5 w-3.5 shrink-0 text-[#25D366]" />
              <span>WhatsApp Book</span>
            </a>

            <a
              href={whatsappEnquiryHref}
              target="_blank"
              rel="noopener noreferrer"
              data-whatsapp-trip-enquiry="true"
              onClick={() => {
                setCalendarOpen(false);
                trackGenerateLead({
                  leadType: "trip_inquiry",
                  interest: trip.name,
                  sourcePage: `/destinations/${trip.slug}`,
                });
                trackWhatsAppClick(`trip_enquiry_${trip.slug}`);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/85 bg-white/65 hover:bg-white/90 px-3 py-2 text-[12px] font-semibold text-[#211715] transition-colors cursor-pointer"
            >
              <WhatsAppIcon className="h-3.5 w-3.5 shrink-0 text-[#25D366]" />
              <span>WhatsApp Ask</span>
            </a>
          </div>

          <button
            type="button"
            data-email-trip-enquiry="true"
            onClick={() => {
              setCalendarOpen(false);
              setErrors({});
              setSubmitError("");
              setStep("inquiry");
            }}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-full border border-[#211715]/12 bg-white/40 hover:border-[#A8432E]/40 hover:bg-white/75 px-3 py-2 text-[12.5px] font-semibold text-[#4A3C37] hover:text-[#A8432E] transition-colors cursor-pointer"
          >
            <Mail className="h-3.5 w-3.5 shrink-0 text-[#A8432E]" />
            <span>Custom Enquiry via Email</span>
          </button>
        </div>
      )}

      {(step === "details" || step === "inquiry") && (
        <form onSubmit={submitForm} className="p-5 space-y-3.5" noValidate>
          <div className="rounded-2xl bg-white/55 border border-white/80 px-3.5 py-2.5 text-xs text-[#4A3C37] flex items-center justify-between gap-2">
            <span className="tabular-meta truncate font-medium">
              {activeDateIso ? fmtDisplayDate(activeDateIso) : "Flexible date"}{" "}
              · {travellers} {travellers === 1 ? "guest" : "guests"}
            </span>
            <span className="tabular-meta font-bold text-[#A8432E] shrink-0">
              {isPriceHidden
                ? "Custom quote"
                : isStartingFrom
                  ? `From ${formatDisplayPricesInline(totalDisplayPrices)}`
                  : formatDisplayPricesInline(totalDisplayPrices)}
            </span>
          </div>

          <div className="space-y-1">
            <p className="font-display text-[15px] font-bold text-[#211715]">
              {step === "inquiry"
                ? "Trip Enquiry via Email"
                : "Complete Your Booking Request"}
            </p>
            {step === "inquiry" && (
              <div className="flex items-center justify-between gap-2 text-[11px] text-[#78655E]">
                <span className="truncate">To: {displayContactEmail}</span>
                <a
                  href={mailtoHref}
                  data-mailto-trip-enquiry="true"
                  className="shrink-0 font-semibold text-[#A8432E] hover:underline"
                >
                  Open email app
                </a>
              </div>
            )}
          </div>

          {(
            [
              ["name", "Full name", "text"],
              ["email", "Email address", "email"],
              ["phone", "Phone / WhatsApp (optional)", "tel"],
            ] as const
          ).map(([key, label, type]) => (
            <div key={key}>
              <input
                type={type}
                placeholder={label}
                aria-label={label}
                value={form[key]}
                onChange={(e) =>
                  setForm((f) => ({ ...f, [key]: e.target.value }))
                }
                className={`w-full rounded-xl border bg-white/70 px-3.5 py-2.5 text-[13px] text-[#211715] placeholder:text-[#78655E] focus:border-[#A8432E] focus:bg-white/90 focus:outline-none transition-colors ${
                  errors[key] ? "border-rose-600" : "border-white/85"
                }`}
              />
              {errors[key] && (
                <p className="mt-1 text-[11px] font-medium text-rose-700">
                  {errors[key]}
                </p>
              )}
            </div>
          ))}

          <textarea
            placeholder={
              step === "inquiry"
                ? "What would you like to know? (dates, custom itinerary, fitness, permits…)"
                : "Any notes? (dietary needs, hotel preference, prior altitude experience…)"
            }
            aria-label="Notes"
            rows={3}
            value={form.notes}
            onChange={(e) =>
              setForm((f) => ({ ...f, notes: e.target.value }))
            }
            className="w-full resize-none rounded-xl border border-white/85 bg-white/70 px-3.5 py-2.5 text-[13px] text-[#211715] placeholder:text-[#78655E] focus:border-[#A8432E] focus:bg-white/90 focus:outline-none transition-colors"
          />

          {submitError && (
            <p className="text-xs text-rose-700 font-medium">{submitError}</p>
          )}

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setErrors({});
                setSubmitError("");
                setStep("quote");
              }}
              className="rounded-full border border-white/85 bg-white/65 px-4 py-2.5 text-xs font-semibold text-[#4A3C37] hover:text-[#211715] cursor-pointer transition-colors"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#A8432E] hover:bg-[#8C3422] py-2.5 text-xs font-semibold text-[#FFF8F2] shadow-sm cursor-pointer transition-colors disabled:opacity-60"
            >
              {step === "inquiry" && <Mail className="h-3.5 w-3.5 shrink-0" />}
              <span>
                {submitting
                  ? "Sending..."
                  : step === "inquiry"
                    ? "Send Email Enquiry"
                    : "Confirm Booking"}
              </span>
            </button>
          </div>
        </form>
      )}

      {(step === "done" || step === "inquiry_done") && (
        <div className="p-6 text-center space-y-3">
          <div className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-emerald-600/15 border border-emerald-600/30 text-emerald-800">
            <Check className="h-5 w-5" />
          </div>
          <h3 className="font-display text-lg font-bold text-[#211715]">
            {step === "inquiry_done"
              ? "Email Enquiry Sent"
              : "Booking Request Sent"}
          </h3>
          <p className="text-xs text-[#4A3C37] leading-relaxed">
            Thank you, {form.name.split(" ")[0]}. Our Kathmandu team has
            received your{" "}
            {step === "inquiry_done" ? "question about" : "booking request for"}{" "}
            <strong className="text-[#211715]">{trip.name}</strong>
            {activeDateIso ? ` (${fmtDisplayDate(activeDateIso)})` : ""} and
            will reply shortly.
          </p>
          <div className="pt-1">
            <span className="tabular-meta inline-block rounded-full bg-white/75 border border-white/85 px-3 py-1 text-xs font-semibold text-[#A8432E]">
              Ref: {reference}
            </span>
          </div>
          {step === "done" && (
            <p className="font-display tabular-meta text-base font-bold text-[#A8432E]">
              Total:{" "}
              {formatDisplayPricesInline(
                resolveDisplayPrices({
                  priceNpr: confirmedTotal ?? total,
                  priceUsd:
                    activeUnitUsd !== null
                      ? scaleCurrencyPrice(
                          total,
                          confirmedTotal ?? total,
                          activeUnitUsd * effectiveTravellers
                        )
                      : null,
                  priceEur:
                    activeUnitEur !== null
                      ? scaleCurrencyPrice(
                          total,
                          confirmedTotal ?? total,
                          activeUnitEur * effectiveTravellers
                        )
                      : null,
                  mode: trip.priceCurrencyDisplay,
                })
              )}
            </p>
          )}
          <button
            type="button"
            onClick={() => setStep("quote")}
            className="mt-1 inline-block text-xs font-semibold text-[#A8432E] hover:underline cursor-pointer"
          >
            Back to booking options
          </button>
        </div>
      )}

      {/* Bottom Expert Help Strip */}
      <div className="rounded-b-3xl border-t border-[#211715]/10 bg-white/35 px-5 py-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {safeAvatarUrl && !avatarLoadFailed ? (
            <div className="h-11 w-11 rounded-full overflow-hidden border-2 border-white ring-1 ring-[#A8432E]/25 bg-white/60 shrink-0 shadow-xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={safeAvatarUrl}
                alt="Trek Expert"
                data-expert-advice-avatar="true"
                onError={() => setAvatarLoadFailed(true)}
                className="h-full w-full object-cover object-top"
              />
            </div>
          ) : (
            <div className="h-10 w-10 rounded-full border border-white/85 bg-white/70 grid place-items-center shrink-0">
              <Mountain className="h-4.5 w-4.5 text-[#A8432E]" />
            </div>
          )}
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-[#78655E] leading-tight">
              Need route advice?
            </p>
            <Link
              href="/contact"
              className="font-display text-[14px] font-bold text-[#211715] hover:text-[#A8432E] transition-colors truncate block"
            >
              Speak to a Guide
            </Link>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              data-expert-advice-whatsapp="true"
              onClick={() =>
                trackWhatsAppClick(`booking_panel_number_${trip.slug}`)
              }
              className="tabular-meta inline-flex items-center gap-1.5 text-xs font-semibold text-[#A8432E] hover:underline truncate mt-0.5"
            >
              <WhatsAppIcon className="h-3.5 w-3.5 shrink-0 text-[#25D366]" />
              <span>{displayWhatsappNumber}</span>
            </a>
          </div>
        </div>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackWhatsAppClick(`booking_panel_${trip.slug}`)}
          aria-label="Chat with a trek expert on WhatsApp"
          className="h-10 w-10 rounded-full bg-[#25D366] text-white hover:bg-[#1fa855] shadow-xs grid place-items-center transition-colors shrink-0"
        >
          <WhatsAppIcon className="h-5 w-5" />
        </a>
      </div>
    </div>
  );
}
