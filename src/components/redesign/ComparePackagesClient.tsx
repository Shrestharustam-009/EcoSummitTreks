"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeftRight,
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  Compass,
  MapPin,
  Mountain,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Users,
  Utensils,
  X,
} from "lucide-react";
import TopographicContours from "@/components/redesign/TopographicContours";
import TripPriceDisplay from "@/components/redesign/TripPriceDisplay";
import {
  MAX_COMPARE_PACKAGES,
  useStorefrontPreferences,
} from "@/components/redesign/StorefrontPreferencesProvider";
import { getFallbackTripImage } from "@/components/redesign/types";
import { resolveMediaUrl } from "@/lib/media";
import type { TripPriceDisplayMode } from "@/lib/types";

export interface CompareTripDTO {
  id: string;
  slug: string;
  name: string;
  country: string;
  region: string | null;
  area: string;
  categories: string[];
  days: number;
  maxAltitude: number;
  difficulty: string;
  price: number;
  priceUsd: number | null;
  priceEur: number | null;
  currencyPrices: Record<string, number>;
  priceDisplayMode: TripPriceDisplayMode;
  bestSeason: string;
  groupMax: number;
  accommodationSummary: string | null;
  mealsSummary: string | null;
  transportSummary: string | null;
  highlights: string[];
  includes: string[];
  excludes: string[];
  image: string;
  tagline: string;
  isFeatured: boolean;
  badge: string | null;
  avgRating: number | null;
  reviewCount: number;
}

function formatCategoryLabel(slug: string): string {
  return slug
    .split("-")
    .map((p) => (p ? p.charAt(0).toUpperCase() + p.slice(1) : ""))
    .join(" ");
}

function PackagePickerDropdown({
  trips,
  excludedSlugs,
  triggerLabel,
  variant = "add",
  onSelect,
}: {
  trips: CompareTripDTO[];
  excludedSlugs: string[];
  triggerLabel: string;
  variant?: "add" | "swap";
  onSelect: (slug: string) => void;
}) {
  const { formatPrice } = useStorefrontPreferences();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return trips.filter((t) => {
      if (excludedSlugs.includes(t.slug)) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.area.toLowerCase().includes(q) ||
        (t.region || "").toLowerCase().includes(q) ||
        t.difficulty.toLowerCase().includes(q)
      );
    });
  }, [trips, excludedSlugs, query]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          setQuery("");
        }}
        className={
          variant === "add"
            ? "inline-flex items-center gap-1.5 rounded-full bg-[#2D634E] hover:bg-[#214D3C] px-4 py-2 text-xs font-semibold text-[#F7FAF7] shadow-sm transition-colors cursor-pointer whitespace-nowrap"
            : "inline-flex w-full items-center justify-between gap-1.5 rounded-xl border border-white/85 bg-white/65 px-2.5 py-1.5 text-[11.5px] font-semibold text-[#3A4A42] hover:border-[#2D634E]/45 hover:text-[#2D634E] transition-colors cursor-pointer"
        }
      >
        <span className="inline-flex items-center gap-1.5 truncate">
          {variant === "add" ? (
            <Plus className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <ArrowLeftRight className="h-3 w-3 shrink-0 text-[#2D634E]" />
          )}
          <span className="truncate">{triggerLabel}</span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 opacity-75 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="glass-sunset absolute right-0 top-full z-[80] mt-2 w-72 sm:w-80 rounded-2xl !bg-[#ECF0EB]/98 p-2.5 shadow-[0_24px_48px_-14px_rgba(21, 32, 27,0.3)]">
          <div className="relative mb-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#62746A]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search treks, peaks, or regions..."
              autoFocus
              className="w-full rounded-xl border border-white/85 bg-white/80 pl-8 pr-3 py-2 text-xs text-[#15201B] placeholder:text-[#62746A] focus:border-[#2D634E] focus:outline-none"
            />
          </div>

          <div className="max-h-64 overflow-y-auto space-y-1 pr-0.5">
            {filtered.length === 0 ? (
              <p className="px-3 py-4 text-center text-xs text-[#62746A]">
                No matching packages available.
              </p>
            ) : (
              filtered.map((t) => (
                <button
                  key={t.slug}
                  type="button"
                  onClick={() => {
                    onSelect(t.slug);
                    setOpen(false);
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left hover:bg-white/85 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="font-display text-xs font-bold text-[#15201B] truncate">
                      {t.name}
                    </p>
                    <p className="tabular-meta text-[10.5px] text-[#62746A] truncate">
                      {t.area} · {t.days}d ·{" "}
                      {t.maxAltitude.toLocaleString("en-US")}m
                    </p>
                  </div>
                  <span className="tabular-meta shrink-0 text-[11px] font-bold text-[#2D634E]">
                    {formatPrice(t)}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ComparePackagesClient({
  trips,
  brandName,
}: {
  trips: CompareTripDTO[];
  brandName: string;
}) {
  const searchParams = useSearchParams();
  const {
    compareSlugs,
    addCompare,
    removeCompare,
    clearCompare,
    resolvePrice,
    t,
  } = useStorefrontPreferences();

  const tripBySlug = useMemo(
    () => new Map(trips.map((item) => [item.slug, item])),
    [trips]
  );

  const defaultFeaturedSlugs = useMemo(() => {
    const featured = trips.filter((x) => x.isFeatured);
    const pool = featured.length >= 2 ? featured : trips;
    return pool.slice(0, 2).map((x) => x.slug);
  }, [trips]);

  const queryParamSlugs = useMemo(() => {
    const raw = searchParams.get("trips") ?? "";
    if (!raw.trim()) return [];
    return Array.from(
      new Set(
        raw
          .split(",")
          .map((s) => s.trim())
          .filter((s) => tripBySlug.has(s))
      )
    ).slice(0, MAX_COMPARE_PACKAGES);
  }, [searchParams, tripBySlug]);

  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(() => {
    if (queryParamSlugs.length >= 2) return queryParamSlugs;
    if (queryParamSlugs.length === 1) {
      const filler = defaultFeaturedSlugs.find((s) => s !== queryParamSlugs[0]);
      return filler ? [queryParamSlugs[0], filler] : queryParamSlugs;
    }
    return defaultFeaturedSlugs;
  });

  const [diffOnly, setDiffOnly] = useState(false);
  const initializedFromContextRef = useRef(false);

  // Sync queued compareSlugs from localStorage context once hydrated (unless URL ?trips= explicitly specified)
  useEffect(() => {
    if (initializedFromContextRef.current) return;
    if (queryParamSlugs.length > 0) {
      initializedFromContextRef.current = true;
      return;
    }
    const validQueued = compareSlugs.filter((s) => tripBySlug.has(s));
    if (validQueued.length >= 2) {
      setSelectedSlugs(validQueued.slice(0, MAX_COMPARE_PACKAGES));
      initializedFromContextRef.current = true;
    } else if (validQueued.length === 1) {
      const filler = defaultFeaturedSlugs.find((s) => s !== validQueued[0]);
      setSelectedSlugs(filler ? [validQueued[0], filler] : validQueued);
      initializedFromContextRef.current = true;
    }
  }, [compareSlugs, queryParamSlugs, tripBySlug, defaultFeaturedSlugs]);

  // Keep URL shareable without triggering scroll jump
  useEffect(() => {
    if (typeof window === "undefined" || selectedSlugs.length === 0) return;
    const url = new URL(window.location.href);
    const nextParam = selectedSlugs.join(",");
    if (url.searchParams.get("trips") !== nextParam) {
      url.searchParams.set("trips", nextParam);
      window.history.replaceState(null, "", url.toString());
    }
  }, [selectedSlugs]);

  const activeTrips = useMemo(
    () =>
      selectedSlugs
        .map((s) => tripBySlug.get(s))
        .filter((x): x is CompareTripDTO => Boolean(x)),
    [selectedSlugs, tripBySlug]
  );

  function handleAddColumn(slug: string) {
    if (selectedSlugs.includes(slug) || selectedSlugs.length >= MAX_COMPARE_PACKAGES) {
      return;
    }
    setSelectedSlugs((prev) => [...prev, slug]);
    addCompare(slug);
  }

  function handleSwapColumn(index: number, newSlug: string) {
    const oldSlug = selectedSlugs[index];
    setSelectedSlugs((prev) => {
      const next = [...prev];
      next[index] = newSlug;
      return next;
    });
    if (oldSlug) removeCompare(oldSlug);
    addCompare(newSlug);
  }

  function handleRemoveColumn(slug: string) {
    setSelectedSlugs((prev) => prev.filter((s) => s !== slug));
    removeCompare(slug);
  }

  function handleReset() {
    clearCompare();
    setSelectedSlugs(defaultFeaturedSlugs);
    setDiffOnly(false);
  }

  // Lowest resolved price & highest altitude across active columns for subtle visual callouts
  const lowestPriceSlug = useMemo(() => {
    let bestSlug: string | null = null;
    let bestVal = Infinity;
    for (const item of activeTrips) {
      if (item.priceDisplayMode === "HIDDEN") continue;
      const resolved = resolvePrice(item);
      if (resolved.amount > 0 && resolved.amount < bestVal) {
        bestVal = resolved.amount;
        bestSlug = item.slug;
      }
    }
    return activeTrips.length >= 2 ? bestSlug : null;
  }, [activeTrips, resolvePrice]);

  // Helper to check if a comparison row has differing values across columns
  const rowHasDiff = (values: string[]): boolean => {
    if (values.length <= 1) return true;
    const unique = new Set(values.map((v) => v.trim().toLowerCase()));
    return unique.size > 1;
  };

  const priceDiff = rowHasDiff(
    activeTrips.map((x) =>
      x.priceDisplayMode === "HIDDEN" ? "hidden" : String(resolvePrice(x).amount)
    )
  );
  const daysDiff = rowHasDiff(activeTrips.map((x) => String(x.days)));
  const altDiff = rowHasDiff(activeTrips.map((x) => String(x.maxAltitude)));
  const difficultyDiff = rowHasDiff(activeTrips.map((x) => x.difficulty));
  const seasonDiff = rowHasDiff(activeTrips.map((x) => x.bestSeason));
  const regionDiff = rowHasDiff(
    activeTrips.map((x) => `${x.area}|${x.categories.join(",")}`)
  );
  const groupDiff = rowHasDiff(activeTrips.map((x) => String(x.groupMax)));
  const logisticsDiff = rowHasDiff(
    activeTrips.map(
      (x) => `${x.accommodationSummary || ""}|${x.mealsSummary || ""}`
    )
  );

  const showRow = (hasDiff: boolean) => !diffOnly || hasDiff;
  const colMinWidth = activeTrips.length >= 4 ? "min-w-[235px]" : "min-w-[260px]";

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#ECF0EB] pt-28 md:pt-32 pb-20 text-[#15201B]">
      <TopographicContours corners={["top-right", "bottom-left"]} />

      {/* Soft ambient sunset glow orbs behind Liquid Glass cards */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute -right-24 top-20 h-[420px] w-[420px] rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(136, 191, 161, 0.28) 0%, rgba(136, 191, 161, 0) 70%)",
          }}
        />
        <div
          className="absolute -left-24 bottom-28 h-[380px] w-[380px] rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(45, 99, 78, 0.14) 0%, rgba(45, 99, 78, 0) 70%)",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1160px] px-6 lg:px-10 space-y-7">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
              {brandName} · Side-by-Side Comparison
            </p>
            <h1 className="font-display text-[clamp(1.9rem,3.4vw,2.8rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#15201B]">
              {t("compare.title", "Compare Himalayan Treks")}
            </h1>
            <p className="text-[14.5px] md:text-[15px] leading-[1.65] text-[#3A4A42]">
              Compare elevation profiles, duration, difficulty, seasonal windows,
              inclusions, and live multi-currency pricing across up to{" "}
              {MAX_COMPARE_PACKAGES} expeditions.
            </p>
          </div>

          <Link
            href="/destinations"
            className="glass-sunset inline-flex items-center gap-1.5 self-start md:self-auto rounded-full px-4 py-2 text-xs font-semibold text-[#15201B] hover:text-[#2D634E] transition-colors shrink-0"
          >
            <span>Browse All Packages</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#2D634E]" />
          </Link>
        </div>

        {/* Liquid Glass Control Toolbar */}
        <div className="glass-sunset rounded-2xl p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 relative z-30">
          <div className="flex flex-wrap items-center gap-3">
            <span className="tabular-meta inline-flex items-center gap-1.5 rounded-full border border-white/85 bg-white/70 px-3 py-1.5 text-xs font-semibold text-[#15201B]">
              <Compass className="h-3.5 w-3.5 text-[#2D634E]" />
              <span>
                Comparing {activeTrips.length} of {MAX_COMPARE_PACKAGES}
              </span>
            </span>

            <button
              type="button"
              role="switch"
              aria-checked={diffOnly}
              onClick={() => setDiffOnly((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                diffOnly
                  ? "border-[#2D634E] bg-[#2D634E] text-[#F7FAF7]"
                  : "border-white/85 bg-white/60 text-[#3A4A42] hover:bg-white/85 hover:text-[#15201B]"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>Highlight Differences Only</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeTrips.length < MAX_COMPARE_PACKAGES &&
              trips.length > activeTrips.length && (
                <PackagePickerDropdown
                  trips={trips}
                  excludedSlugs={selectedSlugs}
                  triggerLabel="Add Package to Compare"
                  variant="add"
                  onSelect={handleAddColumn}
                />
              )}

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/85 bg-white/60 px-3.5 py-2 text-xs font-semibold text-[#3A4A42] hover:bg-white/90 hover:text-[#2D634E] transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Comparison Matrix */}
        {activeTrips.length === 0 ? (
          <div className="glass-sunset rounded-3xl p-10 text-center space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#15201B]">
              {t("compare.emptyTitle", "Select up to 4 packages to compare")}
            </h2>
            <p className="mx-auto max-w-md text-sm text-[#3A4A42]">
              {t(
                "compare.emptyBody",
                "Compare elevation, duration, difficulty, pricing, and inclusions side by side."
              )}
            </p>
            <div className="flex justify-center">
              <PackagePickerDropdown
                trips={trips}
                excludedSlugs={[]}
                triggerLabel="Add Your First Package"
                variant="add"
                onSelect={handleAddColumn}
              />
            </div>
          </div>
        ) : (
          <div className="glass-sunset rounded-3xl overflow-hidden">
            <div className="overflow-x-auto">
              <table
                className="w-full table-fixed border-collapse text-left"
                style={{ minWidth: `${175 + activeTrips.length * 255}px` }}
              >
                <colgroup>
                  <col className="w-[175px]" />
                  {activeTrips.map((trip) => (
                    <col key={trip.slug} />
                  ))}
                </colgroup>
                {/* Column Header Cards */}
                <thead>
                  <tr className="border-b border-[#15201B]/10 align-top">
                    <th className="w-[175px] min-w-[160px] bg-white/35 p-5 align-bottom">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                        Specifications
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#62746A] font-normal">
                        Switch currencies globally in the header or directly on
                        any package column.
                      </p>
                    </th>

                    {activeTrips.map((trip, idx) => {
                      const imgSrc = resolveMediaUrl(
                        trip.image,
                        getFallbackTripImage(idx)
                      );
                      return (
                        <th
                          key={trip.slug}
                          className={`${colMinWidth} border-l border-[#15201B]/10 p-4 sm:p-5 font-normal align-top`}
                        >
                          <div className="space-y-3">
                            {/* Photo Header */}
                            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#162620]">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={imgSrc}
                                alt={trip.name}
                                className="h-full w-full object-cover"
                              />
                              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#15201B]/70 via-transparent to-[#15201B]/20" />

                              <span className="absolute left-2.5 top-2.5 inline-flex max-w-[72%] items-center gap-1 rounded-full border border-white/25 bg-[#15201B]/58 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#F7FAF7] backdrop-blur-md">
                                <MapPin className="h-3 w-3 shrink-0 text-[#88BFA1]" />
                                <span className="truncate">{trip.area}</span>
                              </span>

                              {activeTrips.length > 1 && (
                                <button
                                  type="button"
                                  aria-label={`Remove ${trip.name} from comparison`}
                                  onClick={() => handleRemoveColumn(trip.slug)}
                                  className="absolute right-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-full border border-white/30 bg-[#15201B]/60 text-[#F7FAF7] hover:bg-[#2D634E] transition-colors cursor-pointer backdrop-blur-md"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              )}

                              {trip.avgRating !== null && (
                                <span className="tabular-meta absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full border border-white/25 bg-[#15201B]/60 px-2 py-0.5 text-[10.5px] font-semibold text-[#F7FAF7] backdrop-blur-md">
                                  <Star className="h-3 w-3 fill-[#88BFA1] text-[#88BFA1]" />
                                  <span>{trip.avgRating.toFixed(1)}</span>
                                  <span className="opacity-70">
                                    ({trip.reviewCount})
                                  </span>
                                </span>
                              )}
                            </div>

                            {/* Swap Package Picker */}
                            <PackagePickerDropdown
                              trips={trips}
                              excludedSlugs={selectedSlugs.filter(
                                (s) => s !== trip.slug
                              )}
                              triggerLabel="Swap Package"
                              variant="swap"
                              onSelect={(nextSlug) =>
                                handleSwapColumn(idx, nextSlug)
                              }
                            />

                            {/* Title & Live Per-Package Price */}
                            <div className="space-y-1.5">
                              <Link
                                href={`/destinations/${trip.slug}`}
                                className="font-display block text-[16.5px] font-bold leading-snug tracking-[-0.02em] text-[#15201B] hover:text-[#2D634E] transition-colors line-clamp-2"
                              >
                                {trip.name}
                              </Link>
                              <div className="pt-0.5">
                                <TripPriceDisplay
                                  trip={trip}
                                  variant="detail"
                                  showInlineSwitcher={true}
                                  priceClassName="font-display tabular-meta text-[17px] font-bold text-[#2D634E]"
                                />
                              </div>
                            </div>
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#15201B]/10 text-[13.5px]">
                  {/* 1. Price */}
                  {showRow(priceDiff) && (
                    <tr className={diffOnly && priceDiff ? "bg-[#2D634E]/[0.04]" : ""}>
                      <td className="bg-white/35 px-5 py-4 text-xs font-semibold uppercase tracking-[0.08em] text-[#62746A]">
                        Price
                      </td>
                      {activeTrips.map((trip) => (
                        <td
                          key={trip.slug}
                          className="border-l border-[#15201B]/10 px-5 py-4 align-middle"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <TripPriceDisplay
                              trip={trip}
                              variant="card"
                              showInlineSwitcher={true}
                            />
                            {lowestPriceSlug === trip.slug && (
                              <span className="rounded-full bg-emerald-600/12 border border-emerald-700/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                                Best Value
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-[11px] text-[#62746A]">
                            {trip.priceDisplayMode === "HIDDEN"
                              ? "Custom quote"
                              : trip.priceDisplayMode === "STARTING_FROM"
                                ? "Starting from · per person"
                                : "Per person"}
                          </p>
                        </td>
                      ))}
                    </tr>
                  )}

                  {/* 2. Duration */}
                  {showRow(daysDiff) && (
                    <tr className={diffOnly && daysDiff ? "bg-[#2D634E]/[0.04]" : ""}>
                      <td className="bg-white/35 px-5 py-4 text-xs font-semibold uppercase tracking-[0.08em] text-[#62746A]">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-[#2D634E]" />
                          Duration
                        </span>
                      </td>
                      {activeTrips.map((trip) => (
                        <td
                          key={trip.slug}
                          className="border-l border-[#15201B]/10 px-5 py-4 font-display tabular-meta text-[15px] font-bold text-[#15201B]"
                        >
                          {trip.days} {trip.days === 1 ? "Day" : "Days"}
                        </td>
                      ))}
                    </tr>
                  )}

                  {/* 3. Max Altitude */}
                  {showRow(altDiff) && (
                    <tr className={diffOnly && altDiff ? "bg-[#2D634E]/[0.04]" : ""}>
                      <td className="bg-white/35 px-5 py-4 text-xs font-semibold uppercase tracking-[0.08em] text-[#62746A]">
                        <span className="inline-flex items-center gap-1.5">
                          <Mountain className="h-3.5 w-3.5 text-[#2D634E]" />
                          Max Altitude
                        </span>
                      </td>
                      {activeTrips.map((trip) => {
                        const pct = Math.min(
                          100,
                          Math.max(12, Math.round((trip.maxAltitude / 8848) * 100))
                        );
                        return (
                          <td
                            key={trip.slug}
                            className="border-l border-[#15201B]/10 px-5 py-4"
                          >
                            <p className="font-display tabular-meta text-[15px] font-bold text-[#15201B]">
                              {trip.maxAltitude.toLocaleString("en-US")} m
                            </p>
                            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#15201B]/10">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-[#2D634E] to-[#88BFA1]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  )}

                  {/* 4. Difficulty */}
                  {showRow(difficultyDiff) && (
                    <tr className={diffOnly && difficultyDiff ? "bg-[#2D634E]/[0.04]" : ""}>
                      <td className="bg-white/35 px-5 py-4 text-xs font-semibold uppercase tracking-[0.08em] text-[#62746A]">
                        Difficulty
                      </td>
                      {activeTrips.map((trip) => (
                        <td
                          key={trip.slug}
                          className="border-l border-[#15201B]/10 px-5 py-4"
                        >
                          <span className="inline-flex items-center rounded-full border border-[#2D634E]/25 bg-[#2D634E]/10 px-3 py-0.5 text-xs font-semibold text-[#2D634E]">
                            {trip.difficulty}
                          </span>
                        </td>
                      ))}
                    </tr>
                  )}

                  {/* 5. Best Season */}
                  {showRow(seasonDiff) && (
                    <tr className={diffOnly && seasonDiff ? "bg-[#2D634E]/[0.04]" : ""}>
                      <td className="bg-white/35 px-5 py-4 text-xs font-semibold uppercase tracking-[0.08em] text-[#62746A]">
                        Best Season
                      </td>
                      {activeTrips.map((trip) => (
                        <td
                          key={trip.slug}
                          className="border-l border-[#15201B]/10 px-5 py-4 font-medium text-[#15201B]"
                        >
                          {trip.bestSeason}
                        </td>
                      ))}
                    </tr>
                  )}

                  {/* 6. Region & Category */}
                  {showRow(regionDiff) && (
                    <tr className={diffOnly && regionDiff ? "bg-[#2D634E]/[0.04]" : ""}>
                      <td className="bg-white/35 px-5 py-4 text-xs font-semibold uppercase tracking-[0.08em] text-[#62746A]">
                        Region &amp; Category
                      </td>
                      {activeTrips.map((trip) => (
                        <td
                          key={trip.slug}
                          className="border-l border-[#15201B]/10 px-5 py-4 space-y-1.5"
                        >
                          <p className="font-semibold text-[#15201B]">
                            {trip.area}
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {trip.categories.slice(0, 3).map((cat) => (
                              <span
                                key={cat}
                                className="rounded-full border border-white/80 bg-white/65 px-2 py-0.5 text-[10.5px] font-medium text-[#3A4A42]"
                              >
                                {formatCategoryLabel(cat)}
                              </span>
                            ))}
                          </div>
                        </td>
                      ))}
                    </tr>
                  )}

                  {/* 7. Group Size */}
                  {showRow(groupDiff) && (
                    <tr className={diffOnly && groupDiff ? "bg-[#2D634E]/[0.04]" : ""}>
                      <td className="bg-white/35 px-5 py-4 text-xs font-semibold uppercase tracking-[0.08em] text-[#62746A]">
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5 text-[#2D634E]" />
                          Group Size
                        </span>
                      </td>
                      {activeTrips.map((trip) => (
                        <td
                          key={trip.slug}
                          className="border-l border-[#15201B]/10 px-5 py-4 tabular-meta font-medium text-[#15201B]"
                        >
                          Up to {trip.groupMax} trekkers
                        </td>
                      ))}
                    </tr>
                  )}

                  {/* 8. Accommodation & Meals */}
                  {showRow(logisticsDiff) && (
                    <tr className={diffOnly && logisticsDiff ? "bg-[#2D634E]/[0.04]" : ""}>
                      <td className="bg-white/35 px-5 py-4 text-xs font-semibold uppercase tracking-[0.08em] text-[#62746A] align-top">
                        <span className="inline-flex items-center gap-1.5">
                          <Utensils className="h-3.5 w-3.5 text-[#2D634E]" />
                          Stay &amp; Meals
                        </span>
                      </td>
                      {activeTrips.map((trip) => (
                        <td
                          key={trip.slug}
                          className="border-l border-[#15201B]/10 px-5 py-4 align-top space-y-1.5 text-[12.5px] text-[#3A4A42]"
                        >
                          <p>
                            <strong className="text-[#15201B]">Stay:</strong>{" "}
                            {trip.accommodationSummary ||
                              "Handpicked mountain lodges & boutique city hotels"}
                          </p>
                          <p>
                            <strong className="text-[#15201B]">Meals:</strong>{" "}
                            {trip.mealsSummary ||
                              "Full-board trail meals + Kathmandu breakfast"}
                          </p>
                        </td>
                      ))}
                    </tr>
                  )}

                  {/* 9. Key Highlights */}
                  <tr>
                    <td className="bg-white/35 px-5 py-4 text-xs font-semibold uppercase tracking-[0.08em] text-[#62746A] align-top">
                      Key Highlights
                    </td>
                    {activeTrips.map((trip) => (
                      <td
                        key={trip.slug}
                        className="border-l border-[#15201B]/10 px-5 py-4 align-top"
                      >
                        <ul className="space-y-1.5 text-[12.5px] leading-relaxed text-[#3A4A42]">
                          {(trip.highlights.length > 0
                            ? trip.highlights.slice(0, 4)
                            : [trip.tagline]
                          ).map((item, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2D634E]" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>

                  {/* 10. Included */}
                  <tr>
                    <td className="bg-white/35 px-5 py-4 text-xs font-semibold uppercase tracking-[0.08em] text-[#62746A] align-top">
                      Included
                    </td>
                    {activeTrips.map((trip) => (
                      <td
                        key={trip.slug}
                        className="border-l border-[#15201B]/10 px-5 py-4 align-top"
                      >
                        <ul className="space-y-1.5 text-[12.5px] leading-relaxed text-[#3A4A42]">
                          {(trip.includes.length > 0
                            ? trip.includes.slice(0, 5)
                            : [
                                "Licensed local Himalayan Sherpa guide",
                                "All trekking permits & TIMS documentation",
                                "Airport transfers & ground logistics",
                              ]
                          ).map((item, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2D634E]" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>

                  {/* 11. Direct Actions */}
                  <tr className="bg-white/35">
                    <td className="px-5 py-5 text-xs font-semibold uppercase tracking-[0.08em] text-[#62746A]">
                      Next Step
                    </td>
                    {activeTrips.map((trip) => (
                      <td
                        key={trip.slug}
                        className="border-l border-[#15201B]/10 px-5 py-5"
                      >
                        <div className="flex flex-col gap-2">
                          <Link
                            href={`/destinations/${trip.slug}#book`}
                            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#2D634E] hover:bg-[#214D3C] px-4 py-2.5 text-xs font-semibold text-[#F7FAF7] shadow-sm transition-colors"
                          >
                            <span>{t("trip.bookNow", "Book Now")}</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                          <Link
                            href={`/destinations/${trip.slug}`}
                            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/85 bg-white/70 hover:bg-white px-4 py-2 text-xs font-semibold text-[#15201B] hover:text-[#2D634E] transition-colors"
                          >
                            <span>
                              {t("trip.viewItinerary", "View Itinerary")}
                            </span>
                            <ArrowRight className="h-3 w-3" />
                          </Link>
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
