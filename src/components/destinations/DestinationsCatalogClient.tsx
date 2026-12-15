"use client";

import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, Compass, ArrowUpRight, X, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { TripCard } from "@/components/destinations/TripCard";
import TopographicContours from "@/components/redesign/TopographicContours";
import GlassCard from "@/components/storefront/GlassCard";
import SlidingGlassTabs from "@/components/storefront/SlidingGlassTabs";
import type { DestinationTaxonomyDTO, TripDTO } from "@/lib/types";

function RegionPill({
  active,
  onClick,
  children,
  count,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  count?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-all duration-200 cursor-pointer ${
        active
          ? "bg-[#2D634E] text-[#F7FAF7] shadow-xs"
          : "border border-white/80 bg-white/55 text-[#3A4A42] hover:border-[#2D634E]/40 hover:bg-white/80 hover:text-[#15201B]"
      }`}
    >
      <span>{children}</span>
      {typeof count === "number" && (
        <span
          className={`tabular-meta rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
            active
              ? "bg-white/20 text-[#F7FAF7]"
              : "bg-[#2D634E]/10 text-[#2D634E]"
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
}

export function DestinationsCatalogClient({
  trips,
  taxonomy,
}: {
  trips: TripDTO[];
  taxonomy: DestinationTaxonomyDTO;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const urlQuery = searchParams.get("q") || "";
  const [q, setQ] = useState(urlQuery);
  const [showAtlasIndex, setShowAtlasIndex] = useState(false);

  useEffect(() => {
    setQ(urlQuery);
  }, [urlQuery]);

  const { countries, categories, regions } = taxonomy;

  const rawCountry = searchParams.get("country");
  const rawCategory = searchParams.get("category");
  const rawRegion = searchParams.get("region");
  const rawDuration = searchParams.get("duration") || "";
  const rawPrice = searchParams.get("price") || "";

  const country =
    rawCountry && countries.some((c) => c.slug === rawCountry)
      ? rawCountry
      : undefined;
  const category =
    rawCategory && categories.some((c) => c.slug === rawCategory)
      ? rawCategory
      : undefined;
  const region =
    rawRegion && regions.some((r) => r.slug === rawRegion)
      ? rawRegion
      : undefined;

  const duration = ["1-5", "6-10", "11-16", "17+"].includes(rawDuration)
    ? rawDuration
    : undefined;
  const price = ["under-50k", "50k-150k", "150k-300k", "300k+"].includes(
    rawPrice
  )
    ? rawPrice
    : undefined;

  const activeCategoryObj = category
    ? categories.find((c) => c.slug === category)
    : undefined;
  const visibleRegions = country
    ? regions.filter((r) => r.countrySlug === country)
    : regions;

  const setFilter = (patch: {
    country?: string | undefined;
    category?: string | undefined;
    region?: string | undefined;
    duration?: string | undefined;
    price?: string | undefined;
    q?: string | undefined;
  }) => {
    const next = new URLSearchParams(searchParams.toString());
    const merged = {
      country: "country" in patch ? patch.country : country,
      category: "category" in patch ? patch.category : category,
      region: "region" in patch ? patch.region : region,
      duration: "duration" in patch ? patch.duration : duration,
      price: "price" in patch ? patch.price : price,
      q: "q" in patch ? patch.q : q.trim() || undefined,
    };
    if (merged.country) next.set("country", merged.country);
    else next.delete("country");
    if (merged.category) next.set("category", merged.category);
    else next.delete("category");
    if (merged.region) next.set("region", merged.region);
    else next.delete("region");
    if (merged.duration) next.set("duration", merged.duration);
    else next.delete("duration");
    if (merged.price) next.set("price", merged.price);
    else next.delete("price");
    if ("q" in patch) {
      if (merged.q) next.set("q", merged.q);
      else next.delete("q");
    }

    const qs = next.toString();
    router.replace(qs ? `/destinations?${qs}` : "/destinations", {
      scroll: false,
    });
  };

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    return trips.filter((t) => {
      if (country && t.country !== country) return false;
      if (category && !t.categories.includes(category)) return false;
      if (region && t.region !== region) return false;
      if (
        query &&
        !`${t.name} ${t.area} ${t.tagline}`.toLowerCase().includes(query)
      ) {
        return false;
      }
      if (duration) {
        if (duration === "1-5" && (t.days < 1 || t.days > 5)) return false;
        if (duration === "6-10" && (t.days < 6 || t.days > 10)) return false;
        if (duration === "11-16" && (t.days < 11 || t.days > 16)) return false;
        if (duration === "17+" && t.days < 17) return false;
      }
      if (price) {
        if (price === "under-50k" && t.price >= 50000) return false;
        if (price === "50k-150k" && (t.price < 50000 || t.price > 150000))
          return false;
        if (price === "150k-300k" && (t.price <= 150000 || t.price > 300000))
          return false;
        if (price === "300k+" && t.price <= 300000) return false;
      }
      return true;
    });
  }, [trips, country, category, region, duration, price, q]);

  const countryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of trips) {
      if (t.country) {
        map.set(t.country, (map.get(t.country) ?? 0) + 1);
      }
    }
    return map;
  }, [trips]);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of trips) {
      if (!country || t.country === country) {
        for (const cat of t.categories) {
          map.set(cat, (map.get(cat) ?? 0) + 1);
        }
      }
    }
    return map;
  }, [trips, country]);

  const regionCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of trips) {
      if (
        (!country || t.country === country) &&
        (!category || t.categories.includes(category))
      ) {
        if (t.region) {
          map.set(t.region, (map.get(t.region) ?? 0) + 1);
        }
      }
    }
    return map;
  }, [trips, country, category]);

  const countryFilteredCount = useMemo(() => {
    return trips.filter((t) => !country || t.country === country).length;
  }, [trips, country]);

  const categoryFilteredCount = useMemo(() => {
    return trips.filter(
      (t) =>
        (!country || t.country === country) &&
        (!category || t.categories.includes(category))
    ).length;
  }, [trips, country, category]);

  const title =
    (region && regions.find((r) => r.slug === region)?.name) ||
    (category && categories.find((c) => c.slug === category)?.name) ||
    (country && countries.find((c) => c.slug === country)?.name) ||
    "All Destinations & Expeditions";

  const activeCountryName = country
    ? countries.find((c) => c.slug === country)?.name ?? country
    : "All Countries";

  const hasActiveFilters = Boolean(
    country || category || region || duration || price || q.trim()
  );

  const countryTabs = useMemo(
    () => [
      { id: "__all__", label: "All Countries", count: trips.length },
      ...countries.map((c) => ({
        id: c.slug,
        label: c.name,
        count: countryCounts.get(c.slug) ?? 0,
      })),
    ],
    [countries, countryCounts, trips.length]
  );

  const categoryTabs = useMemo(
    () => [
      { id: "__all__", label: "All Types", count: countryFilteredCount },
      ...categories.map((c) => ({
        id: c.slug,
        label: c.name,
        count: categoryCounts.get(c.slug) ?? 0,
      })),
    ],
    [categories, categoryCounts, countryFilteredCount]
  );

  return (
    <div className="relative min-h-screen bg-[#ECF0EB] text-[#15201B]">
      {/* Alpenglow Header Band with Organic Topographic Contours */}
      <section className="relative overflow-hidden border-b border-[#15201B]/8 bg-gradient-to-b from-[#E4EBE3] via-[#ECF0EB] to-[#ECF0EB] pt-28 md:pt-32 pb-10">
        <TopographicContours corners={["bottom-left", "top-right"]} />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 right-[12%] h-[360px] w-[360px] rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(136, 191, 161, 0.28) 0%, rgba(136, 191, 161, 0) 70%)",
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1160px] px-6 lg:px-10 space-y-5">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-[#62746A]"
          >
            <Link href="/" className="hover:text-[#2D634E] transition-colors">
              Home
            </Link>
            <span className="opacity-50">/</span>
            <span className="font-semibold text-[#2D634E]">Destinations</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                Curated Himalayan Journeys
              </p>
              <h1 className="font-display text-[clamp(2rem,3.6vw,2.9rem)] font-bold tracking-[-0.03em] leading-[1.08] text-[#15201B]">
                {title}
              </h1>
              <p className="text-[14.5px] md:text-[15px] leading-[1.68] text-[#3A4A42]">
                Displaying{" "}
                <strong className="tabular-meta font-semibold text-[#15201B]">
                  {results.length}
                </strong>{" "}
                of{" "}
                <span className="tabular-meta font-medium text-[#15201B]">
                  {trips.length}
                </span>{" "}
                guided treks, high passes, and cultural journeys across the
                Himalayas.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAtlasIndex((v) => !v)}
              className="glass-sunset self-start md:self-end inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[12.5px] font-semibold text-[#15201B] hover:bg-white/80 hover:text-[#2D634E] transition-colors cursor-pointer"
            >
              <Compass className="h-4 w-4 text-[#2D634E]" />
              <span>
                {showAtlasIndex
                  ? "Hide Regional Directory"
                  : "Regional Directory"}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Collapsible Regional Directory */}
      {showAtlasIndex && visibleRegions.length > 0 && (
        <section className="border-b border-[#15201B]/10 bg-[#E4EBE3]/70 py-8">
          <div className="mx-auto max-w-[1160px] px-6 lg:px-10 space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#15201B]/10 pb-3.5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                  Complete Regional Index
                </p>
                <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#15201B] mt-0.5">
                  Routes across {activeCountryName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setFilter({ region: undefined })}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#2D634E] hover:underline cursor-pointer"
              >
                <span>View all regions</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {visibleRegions.map((reg) => (
                <GlassCard
                  key={reg.slug}
                  variant="sunset"
                  hoverLift={false}
                  className="rounded-2xl p-4"
                >
                  <div className="relative z-10">
                    <Link
                      href={`/destinations/region/${reg.slug}`}
                      className="block font-display text-[14px] font-bold text-[#15201B] hover:text-[#2D634E] transition-colors mb-2.5 pb-2 border-b border-[#15201B]/10"
                    >
                      {reg.name}
                    </Link>
                    <ul className="space-y-1.5">
                      {trips
                        .filter(
                          (t) =>
                            t.region === reg.slug &&
                            (!category || t.categories.includes(category))
                        )
                        .map((t) => (
                          <li key={t.slug}>
                            <Link
                              href={`/destinations/${t.slug}`}
                              className="flex items-center justify-between text-[12.5px] text-[#3A4A42] hover:text-[#2D634E] font-medium transition-colors py-0.5"
                            >
                              <span className="truncate pr-2">{t.name}</span>
                              <span className="tabular-meta text-[11px] font-semibold text-[#62746A] shrink-0">
                                {t.days}d
                              </span>
                            </Link>
                          </li>
                        ))}
                    </ul>
                  </div>
                </GlassCard>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Sticky Liquid Glass Filter & Search Bar */}
      <section className="sticky top-[70px] z-30 border-b border-white/60 bg-[#ECF0EB]/82 backdrop-blur-xl">
        <div className="mx-auto max-w-[1160px] px-6 lg:px-10 py-3.5 space-y-3">
          {/* Row 1: Country Sliding Liquid Glass Tabs + Search Box */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <SlidingGlassTabs
              ariaLabel="Filter by country"
              items={countryTabs}
              activeId={country ?? "__all__"}
              onChange={(nextId) => {
                if (nextId === "__all__") {
                  setFilter({ country: undefined, region: undefined });
                  return;
                }
                const keepsRegion =
                  region &&
                  regions.some(
                    (r) => r.slug === region && r.countrySlug === nextId
                  );
                setFilter({
                  country: nextId,
                  region: keepsRegion ? region : undefined,
                });
              }}
            />

            {/* Frosted Search Input */}
            <div className="relative w-full md:w-72 shrink-0">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#62746A]" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search a trek, peak or region…"
                className="w-full rounded-full border border-white/85 bg-white/65 py-2 pl-10 pr-9 text-[13px] text-[#15201B] placeholder:text-[#62746A] backdrop-blur-md focus:border-[#2D634E] focus:bg-white/85 focus:outline-none transition-all shadow-2xs"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => {
                    setQ("");
                    setFilter({ q: undefined });
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#62746A] hover:text-[#15201B] hover:bg-white/70 transition-colors cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Row 2: Trip Types Sliding Liquid Glass Tabs */}
          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline-block text-[11px] font-semibold uppercase tracking-[0.09em] text-[#62746A] shrink-0">
              Style
            </span>
            <SlidingGlassTabs
              ariaLabel="Filter by trip type"
              items={categoryTabs}
              activeId={category ?? "__all__"}
              onChange={(nextId) => {
                if (nextId === "__all__") {
                  setFilter({ category: undefined, region: undefined });
                  return;
                }
                const targetCat = categories.find((c) => c.slug === nextId);
                setFilter({
                  category: nextId,
                  region: targetCat?.groupByRegion ? region : undefined,
                });
              }}
            />
          </div>

          {/* Row 3: Regions Pills (when applicable) */}
          {visibleRegions.length > 0 &&
            (!category || activeCategoryObj?.groupByRegion) && (
              <div className="flex items-center gap-2.5 pt-2 border-t border-[#15201B]/8">
                <span className="hidden sm:inline-block text-[11px] font-semibold uppercase tracking-[0.09em] text-[#62746A] shrink-0">
                  Region
                </span>
                <div className="w-full min-w-0 flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  <RegionPill
                    active={!region}
                    onClick={() => setFilter({ region: undefined })}
                    count={categoryFilteredCount}
                  >
                    All Regions
                  </RegionPill>
                  {visibleRegions.map((r) => (
                    <RegionPill
                      key={r.slug}
                      active={region === r.slug}
                      onClick={() => setFilter({ region: r.slug })}
                      count={regionCounts.get(r.slug) ?? 0}
                    >
                      {r.name}
                    </RegionPill>
                  ))}
                </div>
              </div>
            )}

          {/* Row 4: Active Filters Strip & Reset */}
          {hasActiveFilters && (
            <div className="pt-2 border-t border-[#15201B]/8 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#62746A]">
                  Active:
                </span>

                {country && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/70 px-3 py-1 text-xs font-medium text-[#15201B]">
                    <span>
                      {countries.find((c) => c.slug === country)?.name ?? country}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setFilter({ country: undefined, region: undefined })
                      }
                      className="text-[#62746A] hover:text-[#2D634E] transition-colors cursor-pointer"
                      aria-label="Remove country filter"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {category && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/70 px-3 py-1 text-xs font-medium text-[#15201B]">
                    <span>
                      {categories.find((c) => c.slug === category)?.name ??
                        category}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setFilter({ category: undefined, region: undefined })
                      }
                      className="text-[#62746A] hover:text-[#2D634E] transition-colors cursor-pointer"
                      aria-label="Remove category filter"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {region && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/70 px-3 py-1 text-xs font-medium text-[#15201B]">
                    <span>
                      {regions.find((r) => r.slug === region)?.name ?? region}
                    </span>
                    <button
                      type="button"
                      onClick={() => setFilter({ region: undefined })}
                      className="text-[#62746A] hover:text-[#2D634E] transition-colors cursor-pointer"
                      aria-label="Remove region filter"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {duration && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/70 px-3 py-1 text-xs font-medium text-[#15201B]">
                    <span>Duration: {duration} Days</span>
                    <button
                      type="button"
                      onClick={() => setFilter({ duration: undefined })}
                      className="text-[#62746A] hover:text-[#2D634E] transition-colors cursor-pointer"
                      aria-label="Remove duration filter"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {price && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/70 px-3 py-1 text-xs font-medium text-[#15201B]">
                    <span>Price: {price}</span>
                    <button
                      type="button"
                      onClick={() => setFilter({ price: undefined })}
                      className="text-[#62746A] hover:text-[#2D634E] transition-colors cursor-pointer"
                      aria-label="Remove price filter"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {q && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/70 px-3 py-1 text-xs font-medium text-[#15201B]">
                    <span>&ldquo;{q}&rdquo;</span>
                    <button
                      type="button"
                      onClick={() => {
                        setQ("");
                        setFilter({ q: undefined });
                      }}
                      className="text-[#62746A] hover:text-[#2D634E] transition-colors cursor-pointer"
                      aria-label="Remove search query"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setQ("");
                  router.replace("/destinations", { scroll: false });
                }}
                className="inline-flex items-center gap-1.5 text-[#2D634E] hover:text-[#214D3C] font-semibold text-xs transition-colors cursor-pointer ml-auto"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset all filters</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Trips Grid */}
      <section className="relative overflow-hidden bg-[#E4EBE3]/65 py-12 md:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-20 h-[400px] w-[400px] rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(136, 191, 161, 0.24) 0%, rgba(136, 191, 161, 0) 70%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 bottom-12 h-[360px] w-[360px] rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(102, 154, 126, 0.2) 0%, rgba(102, 154, 126, 0) 70%)",
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1160px] px-6 lg:px-10">
          {results.length > 0 ? (
            <div className="grid gap-5 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((t, i) => (
                <TripCard key={t.slug} trip={t} index={i} />
              ))}
            </div>
          ) : (
            <GlassCard
              variant="sunset"
              hoverLift={false}
              className="rounded-3xl p-10 md:p-14 text-center max-w-lg mx-auto"
            >
              <div className="relative z-10 space-y-3.5">
                <h3 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#15201B]">
                  No routes match those filters
                </h3>
                <p className="text-[14.5px] text-[#3A4A42] leading-relaxed">
                  Try adjusting your search criteria, selecting a different
                  region, or resetting your filters to explore all Himalayan
                  expeditions.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQ("");
                    router.replace("/destinations", { scroll: false });
                  }}
                  className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#2D634E] hover:bg-[#214D3C] px-6 py-2.5 text-[13.5px] font-semibold text-[#F7FAF7] transition-colors cursor-pointer shadow-sm"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Clear all filters</span>
                </button>
              </div>
            </GlassCard>
          )}
        </div>
      </section>
    </div>
  );
}
