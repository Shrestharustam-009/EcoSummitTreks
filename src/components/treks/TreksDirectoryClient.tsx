"use client";

import Link from "next/link";
import { useState, useMemo } from "react";
import {
  ArrowLeftRight,
  ArrowRight,
  Backpack,
  Calendar,
  Check,
  ChevronDown,
  GitFork,
  HeartPulse,
  MountainSnow,
  Plus,
  Search,
  SearchX,
  Trash2,
  X,
} from "lucide-react";
import type { TrekRouteDTO } from "@/lib/types";
import AnimatedElevationGraph from "@/components/AnimatedElevationGraph";
import TopographicContours from "@/components/redesign/TopographicContours";
import GlassCard from "@/components/storefront/GlassCard";
import SlidingGlassTabs from "@/components/storefront/SlidingGlassTabs";

type FilterType = "all" | "under4000" | "highpass" | "spring" | "autumn";
type SortMode = "highest" | "duration" | "name";

const FILTER_TABS: Array<{ id: FilterType; label: string }> = [
  { id: "all", label: "All Treks" },
  { id: "under4000", label: "Under 4,000 m" },
  { id: "highpass", label: "High Passes (>5,000m)" },
  { id: "spring", label: "Spring" },
  { id: "autumn", label: "Autumn" },
];

export function TreksDirectoryClient({
  treks,
  brandName,
}: {
  treks: TrekRouteDTO[];
  brandName?: string;
}) {
  const resolvedBrand = (brandName || "").trim() || "Field Directory";
  const [searchQuery, setSearchQuery] = useState("");
  const [currentFilter, setCurrentFilter] = useState<FilterType>("all");
  const [sortMode, setSortMode] = useState<SortMode>("highest");
  const [comparedTrekIds, setComparedTrekIds] = useState<string[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  const filteredAndSortedTreks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = treks.filter((trek) => {
      const matchesQuery =
        !query ||
        trek.name.toLowerCase().includes(query) ||
        trek.range.toLowerCase().includes(query) ||
        trek.region.toLowerCase().includes(query) ||
        trek.district.toLowerCase().includes(query);

      let matchesFilter = true;
      if (currentFilter === "under4000") {
        matchesFilter = trek.highestPoint < 4000;
      } else if (currentFilter === "highpass") {
        matchesFilter = trek.highestPoint >= 5000;
      } else if (currentFilter === "spring") {
        matchesFilter = trek.season.includes("spring");
      } else if (currentFilter === "autumn") {
        matchesFilter = trek.season.includes("autumn");
      }

      return matchesQuery && matchesFilter;
    });

    return [...filtered].sort((a, b) => {
      if (sortMode === "highest") {
        return b.highestPoint - a.highestPoint;
      }
      if (sortMode === "duration") {
        return a.duration - b.duration;
      }
      if (sortMode === "name") {
        return a.name.localeCompare(b.name);
      }
      return 0;
    });
  }, [treks, searchQuery, currentFilter, sortMode]);

  const toggleCompare = (id: string) => {
    setComparedTrekIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const resetAllFilters = () => {
    setSearchQuery("");
    setCurrentFilter("all");
    setSortMode("highest");
  };

  const comparedTreks = treks.filter((t) => comparedTrekIds.includes(t.id));
  const firstTrekSlug = treks[0]?.slug || "khumbu-glacier-traverse";

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#ECF0EB] text-[#15201B]">
      <TopographicContours corners={["bottom-left", "top-right"]} />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[10%] h-[420px] w-[420px] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(136, 191, 161, 0.28) 0%, rgba(136, 191, 161, 0) 70%)",
        }}
      />

      <div className="relative z-10 w-full max-w-[1160px] mx-auto px-6 lg:px-10 pt-28 md:pt-32 pb-20 space-y-8">
        {/* Section 1: Page Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
              <span>{resolvedBrand} · Technical Route Ledger</span>
              <span className="opacity-45">·</span>
              <span className="text-[#62746A]">Himalayan System</span>
            </div>
            <h1 className="font-display text-[clamp(2rem,3.6vw,2.9rem)] font-bold tracking-[-0.03em] leading-[1.08] text-[#15201B]">
              All Himalayan Treks
            </h1>
            <p className="text-[14.5px] md:text-[15px] text-[#3A4A42] leading-[1.68]">
              Browse and compare technical mountain routes by altitude,
              duration, and elevation profile. Verified waypoint manifests,
              seasonal permit advisories, and high-pass conditions across the
              Himalayan ranges.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href={`/route/${firstTrekSlug}`}
              className="inline-flex items-center gap-2 rounded-full bg-[#2D634E] hover:bg-[#214D3C] px-5 py-2.5 text-[13px] font-semibold text-[#F7FAF7] transition-colors shadow-sm"
            >
              <GitFork className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Inspect Featured Route</span>
            </Link>
          </div>
        </header>

        {/* Section 2: Liquid Glass Search & Filter Controls */}
        <GlassCard
          variant="sunset"
          hoverLift={false}
          className="rounded-3xl p-4 sm:p-5"
        >
          <div className="relative z-10 space-y-4">
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
              <div className="relative flex-1">
                <Search
                  className="h-4 w-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#62746A] pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  className="w-full rounded-full border border-white/85 bg-white/65 pl-11 pr-10 py-2.5 text-[13.5px] text-[#15201B] placeholder:text-[#62746A] focus:outline-none focus:border-[#2D634E] focus:bg-white/90 transition-all"
                  id="searchInput"
                  placeholder="Search peaks, valleys, high passes, or regions..."
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#62746A] hover:text-[#15201B] cursor-pointer"
                    type="button"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <span className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#62746A]">
                  Order
                </span>
                <div className="relative inline-block">
                  <select
                    className="appearance-none rounded-full border border-white/85 bg-white/70 pl-4 pr-9 py-2 text-[13px] font-semibold text-[#15201B] focus:border-[#2D634E] focus:outline-none cursor-pointer"
                    id="sortControl"
                    value={sortMode}
                    onChange={(e) => setSortMode(e.target.value as SortMode)}
                  >
                    <option value="highest">Highest Point</option>
                    <option value="duration">Duration</option>
                    <option value="name">Alphabetically</option>
                  </select>
                  <ChevronDown
                    className="h-4 w-4 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#2D634E]"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>

            {/* Sliding Liquid Glass Filter Tabs */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <SlidingGlassTabs
                ariaLabel="Filter treks"
                items={FILTER_TABS.map((t) => ({
                  id: t.id,
                  label: t.label,
                  count: t.id === "all" ? treks.length : undefined,
                }))}
                activeId={currentFilter}
                onChange={(id) => setCurrentFilter(id as FilterType)}
              />

              <div className="flex items-center gap-3 self-end sm:self-auto">
                <button
                  onClick={() => setShowCompareModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/65 hover:border-[#2D634E]/45 hover:text-[#2D634E] px-3.5 py-1.5 text-xs font-semibold text-[#15201B] transition-colors cursor-pointer"
                  type="button"
                >
                  <ArrowLeftRight
                    className="h-3.5 w-3.5 shrink-0 text-[#2D634E]"
                    aria-hidden="true"
                  />
                  <span className="tabular-meta">
                    Compare ({comparedTrekIds.length})
                  </span>
                </button>
                <button
                  className="text-xs font-semibold text-[#2D634E] hover:underline cursor-pointer"
                  id="resetBtn"
                  type="button"
                  onClick={resetAllFilters}
                >
                  Reset
                </button>
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Section 3: Status Ribbon */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-[#2D634E]" />
            <span
              className="font-display tabular-meta text-[17px] font-bold text-[#15201B]"
              id="trekCounter"
            >
              {filteredAndSortedTreks.length}{" "}
              {filteredAndSortedTreks.length === 1
                ? "route available"
                : "routes available"}
            </span>
          </div>
          <p className="text-xs text-[#62746A]">
            Click <strong className="text-[#15201B]">+</strong> on any row to
            compare routes side by side
          </p>
        </div>

        {/* Section 4: Structured Alpine Catalog Table */}
        <GlassCard
          variant="sunset"
          hoverLift={false}
          className="rounded-3xl"
        >
          <div className="relative z-10 w-full overflow-x-auto">
            <table
              className="w-full text-left border-collapse min-w-[780px]"
              id="treksTable"
            >
              <thead>
                <tr className="bg-white/55 text-[#62746A] border-b border-[#15201B]/10">
                  <th
                    className="py-4 pl-6 pr-4 text-[11px] font-semibold uppercase tracking-[0.09em]"
                    scope="col"
                  >
                    Route &amp; Range
                  </th>
                  <th
                    className="py-4 px-4 text-[11px] font-semibold uppercase tracking-[0.09em]"
                    scope="col"
                  >
                    Difficulty
                  </th>
                  <th
                    className="py-4 px-4 text-[11px] font-semibold uppercase tracking-[0.09em]"
                    scope="col"
                  >
                    Duration
                  </th>
                  <th
                    className="py-4 px-4 text-[11px] font-semibold uppercase tracking-[0.09em]"
                    scope="col"
                  >
                    Highest Point
                  </th>
                  <th
                    className="py-4 px-4 text-[11px] font-semibold uppercase tracking-[0.09em]"
                    scope="col"
                  >
                    Tariff (Rs.)
                  </th>
                  <th
                    className="py-4 px-4 text-[11px] font-semibold uppercase tracking-[0.09em] hidden lg:table-cell"
                    scope="col"
                  >
                    Elevation Profile
                  </th>
                  <th
                    className="py-4 pl-4 pr-6 text-[11px] font-semibold uppercase tracking-[0.09em] text-right"
                    scope="col"
                  >
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="text-[#15201B] divide-y divide-[#15201B]/8">
                {filteredAndSortedTreks.length > 0 ? (
                  filteredAndSortedTreks.map((trek) => {
                    const isCompared = comparedTrekIds.includes(trek.id);
                    return (
                      <tr
                        key={trek.id}
                        className="trek-row group hover:bg-white/55 transition-colors"
                      >
                        <td className="py-4.5 pl-6 pr-4 align-middle">
                          <div className="flex items-start gap-3">
                            <MountainSnow
                              className="h-5 w-5 text-[#2D634E] mt-0.5 shrink-0"
                              aria-hidden="true"
                            />
                            <div className="flex flex-col">
                              <Link
                                href={`/route/${trek.slug}`}
                                className="font-display text-[16px] font-bold text-[#15201B] group-hover:text-[#2D634E] transition-colors"
                              >
                                {trek.name}
                              </Link>
                              <span className="text-[11.5px] font-medium text-[#62746A] mt-0.5">
                                {trek.range} · {trek.district}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="py-4.5 px-4 align-middle">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold border ${
                              trek.difficulty === "Moderate"
                                ? "bg-emerald-600/10 text-emerald-900 border-emerald-600/25"
                                : trek.difficulty === "Strenuous"
                                  ? "bg-[#2D634E]/10 text-[#2D634E] border-[#2D634E]/25"
                                  : "bg-rose-700/12 text-rose-900 border-rose-700/25"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                trek.difficulty === "Moderate"
                                  ? "bg-emerald-700"
                                  : trek.difficulty === "Strenuous"
                                    ? "bg-[#2D634E]"
                                    : "bg-rose-700"
                              }`}
                            />
                            {trek.difficulty}
                          </span>
                        </td>

                        <td className="py-4.5 px-4 align-middle">
                          <div className="flex flex-col">
                            <span className="font-display tabular-meta text-[16px] font-bold text-[#15201B]">
                              {trek.duration} days
                            </span>
                            <span className="text-[12px] text-[#62746A]">
                              {trek.startPoint}
                            </span>
                          </div>
                        </td>

                        <td className="py-4.5 px-4 align-middle">
                          <div className="flex flex-col">
                            <span className="font-display tabular-meta text-[16px] font-bold text-[#15201B]">
                              {trek.highestPoint.toLocaleString("en-US")} m
                            </span>
                            <span className="text-[11.5px] font-medium text-[#2D634E]">
                              {trek.highestPointName}
                            </span>
                          </div>
                        </td>

                        <td className="py-4.5 px-4 align-middle">
                          <span className="font-display tabular-meta text-[15px] font-bold text-[#15201B]">
                            Rs. {(trek.priceFrom * 100).toLocaleString("en-US")}
                          </span>
                        </td>

                        <td className="py-4.5 px-4 align-middle hidden lg:table-cell">
                          <div className="w-36">
                            <AnimatedElevationGraph
                              svgPath={trek.elevationPoints.svgPath}
                              peakCoords={trek.elevationPoints.peakCoords}
                              strokeColor="#2D634E"
                              fillColor="rgba(232, 138, 96, 0.22)"
                              height="h-8"
                            />
                          </div>
                        </td>

                        <td className="py-4.5 pl-4 pr-6 align-middle text-right">
                          <div className="flex items-center justify-end gap-2.5">
                            <button
                              onClick={() => toggleCompare(trek.id)}
                              title={
                                isCompared
                                  ? "Remove from comparison"
                                  : "Add to comparison"
                              }
                              type="button"
                              className={`grid h-8 w-8 place-items-center rounded-full border transition-colors cursor-pointer ${
                                isCompared
                                  ? "bg-[#2D634E] border-[#2D634E] text-[#F7FAF7]"
                                  : "border-white/80 bg-white/60 text-[#3A4A42] hover:border-[#2D634E]/45 hover:text-[#2D634E]"
                              }`}
                            >
                              {isCompared ? (
                                <Check
                                  className="h-3.5 w-3.5 shrink-0"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Plus
                                  className="h-3.5 w-3.5 shrink-0"
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                            <Link
                              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#2D634E] hover:text-[#214D3C] transition-colors"
                              href={`/route/${trek.slug}`}
                            >
                              <span>Inspect</span>
                              <ArrowRight
                                className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5"
                                aria-hidden="true"
                              />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-14 text-center text-[#3A4A42]"
                    >
                      <SearchX
                        className="h-9 w-9 mx-auto mb-2.5 text-[#2D634E]"
                        aria-hidden="true"
                      />
                      <p className="font-display text-lg font-bold text-[#15201B]">
                        No matching routes found
                      </p>
                      <p className="text-sm text-[#62746A] mt-1">
                        Try clearing or modifying your filter parameters.
                      </p>
                      <button
                        onClick={resetAllFilters}
                        type="button"
                        className="mt-4 px-5 py-2 rounded-full bg-[#2D634E] hover:bg-[#214D3C] text-[#F7FAF7] text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Reset All Filters
                      </button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="relative z-10 bg-white/40 px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-3 text-[#3A4A42] border-t border-[#15201B]/8">
            <div className="flex flex-wrap items-center gap-4 text-[11.5px] font-semibold">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#2D634E]" />
                <span>TIMS Registered</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#88BFA1]" />
                <span>Restricted Permits Included</span>
              </div>
            </div>
            <p className="text-xs text-[#62746A]">
              Field telemetry updated weekly by {resolvedBrand} Base Logistics
              (Namche &amp; Pokhara stations).
            </p>
          </div>
        </GlassCard>

        {/* Section 5: Operational Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
          <GlassCard variant="sunset" className="rounded-2xl p-6">
            <div className="relative z-10 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                  Seasonal Window
                </span>
                <Calendar
                  className="h-4.5 w-4.5 shrink-0 text-[#2D634E]"
                  aria-hidden="true"
                />
              </div>
              <h2 className="font-display text-lg font-bold text-[#15201B]">
                Autumn &amp; Spring Windows
              </h2>
              <p className="text-[14px] text-[#3A4A42] leading-relaxed">
                High passes over 5,000m offer crisp morning visibility through
                late spring and autumn. Advance permit clearance ensures smooth
                corridor crossings.
              </p>
            </div>
          </GlassCard>

          <GlassCard variant="sunset" className="rounded-2xl p-6">
            <div className="relative z-10 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                  Acclimatization Rules
                </span>
                <HeartPulse
                  className="h-4.5 w-4.5 shrink-0 text-[#2D634E]"
                  aria-hidden="true"
                />
              </div>
              <h2 className="font-display text-lg font-bold text-[#15201B]">
                Staged Sleep Ascent
              </h2>
              <p className="text-[14px] text-[#3A4A42] leading-relaxed">
                Our standard itineraries enforce conservative sleeping altitude
                increases (&lt;450m per day above 3,200m) with dedicated rest
                stops.
              </p>
            </div>
          </GlassCard>

          <GlassCard variant="sunset" className="rounded-2xl p-6">
            <div className="relative z-10 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                  Gear Logistics
                </span>
                <Backpack
                  className="h-4.5 w-4.5 shrink-0 text-[#2D634E]"
                  aria-hidden="true"
                />
              </div>
              <h2 className="font-display text-lg font-bold text-[#15201B]">
                Porter Ratios &amp; Welfare
              </h2>
              <p className="text-[14px] text-[#3A4A42] leading-relaxed">
                Full adherence to International Porter Protection Group (IPPG)
                guidelines: strict load caps, full mountain gear, and emergency
                medical kits.
              </p>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Comparison Modal */}
      {showCompareModal && (
        <div
          className="fixed inset-0 z-[70] bg-[#111C18]/70 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setShowCompareModal(false)}
        >
          <div
            className="rounded-3xl border border-white/80 bg-[#ECF0EB]/95 backdrop-blur-2xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#15201B]/10 pb-4">
              <div className="space-y-1">
                <h3 className="font-display text-2xl font-bold text-[#15201B]">
                  Route Comparison
                </h3>
                <p className="text-sm text-[#62746A]">
                  Comparing {comparedTreks.length} selected Himalayan routes
                </p>
              </div>
              <button
                onClick={() => setShowCompareModal(false)}
                type="button"
                aria-label="Close comparison"
                className="w-9 h-9 rounded-full border border-white/80 bg-white/70 flex items-center justify-center text-[#15201B] hover:bg-white cursor-pointer"
              >
                <X className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              </button>
            </div>

            {comparedTreks.length === 0 ? (
              <div className="py-12 text-center text-[#62746A] space-y-2.5">
                <ArrowLeftRight
                  className="h-9 w-9 mx-auto text-[#2D634E]"
                  aria-hidden="true"
                />
                <p className="font-display text-lg font-bold text-[#15201B]">
                  No routes selected for comparison
                </p>
                <p className="text-sm">
                  Click the (+) button next to any route to add it to your
                  comparison list.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {comparedTreks.map((trek) => (
                  <div
                    key={trek.id}
                    className="p-5 rounded-2xl border border-white/80 bg-white/60 space-y-4 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#2D634E]">
                          {trek.region}
                        </span>
                        <button
                          onClick={() => toggleCompare(trek.id)}
                          type="button"
                          aria-label={`Remove ${trek.name}`}
                          className="text-[#62746A] hover:text-rose-700 cursor-pointer"
                        >
                          <Trash2
                            className="h-4 w-4 shrink-0"
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                      <h4 className="font-display text-lg font-bold text-[#15201B] mt-1">
                        {trek.name}
                      </h4>
                      <div className="pt-3 space-y-2 text-[13px] text-[#3A4A42]">
                        <div className="flex justify-between gap-2">
                          <span>Max Altitude:</span>
                          <strong className="tabular-meta text-[#15201B] text-right">
                            {trek.highestPoint.toLocaleString("en-US")} m (
                            {trek.highestPointName})
                          </strong>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span>Duration:</span>
                          <strong className="tabular-meta text-[#15201B]">
                            {trek.duration} Days
                          </strong>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span>Difficulty:</span>
                          <strong className="text-[#15201B]">
                            {trek.difficulty}
                          </strong>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span>Estimated Tariff:</span>
                          <strong className="tabular-meta text-[#2D634E]">
                            From Rs.{" "}
                            {(trek.priceFrom * 100).toLocaleString("en-US")}
                          </strong>
                        </div>
                      </div>
                    </div>
                    <Link
                      href={`/route/${trek.slug}`}
                      className="w-full text-center py-2.5 rounded-full bg-[#2D634E] hover:bg-[#214D3C] text-[#F7FAF7] text-xs font-semibold transition-colors block"
                    >
                      View Details →
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
