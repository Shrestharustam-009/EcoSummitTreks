"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getFallbackTripImage } from "@/components/redesign/types";
import { REDESIGN_MEDIA, resolveMediaUrl } from "@/lib/media";
import type { DestinationTaxonomyDTO, NavTripDTO } from "@/lib/types";

interface MegaMenuTab {
  id: string;
  label: string;
  href: string;
  count: number;
  subtitle: string;
  exploreLabel: string;
  fallbackImage: string;
  groupByRegion?: boolean;
  trips: NavTripDTO[];
}

export default function GlassMegaMenu({
  activeMenu,
  navTrips,
  taxonomy,
  onClose,
}: {
  activeMenu: "regions" | "activities";
  navTrips: NavTripDTO[];
  taxonomy?: DestinationTaxonomyDTO;
  onClose: () => void;
}) {
  const allActiveRegions = useMemo(
    () => (taxonomy?.regions ?? []).filter((r) => r.isActive),
    [taxonomy]
  );
  const nepalRegions = useMemo(
    () => allActiveRegions.filter((r) => r.countrySlug === "nepal"),
    [allActiveRegions]
  );
  const regions = nepalRegions.length > 0 ? nepalRegions : allActiveRegions;
  const regionNameBySlug = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of allActiveRegions) {
      map.set(r.slug, r.name);
    }
    return map;
  }, [allActiveRegions]);
  const categories = useMemo(
    () => (taxonomy?.categories ?? []).filter((c) => c.isActive),
    [taxonomy]
  );
  const otherCountries = useMemo(
    () =>
      (taxonomy?.countries ?? []).filter(
        (c) => c.isActive && c.slug !== "nepal"
      ),
    [taxonomy]
  );

  const [selectedRegionTab, setSelectedRegionTab] = useState<string>("popular");
  const [selectedActivityTab, setSelectedActivityTab] = useState<string>("all");
  const [hoveredTripSlug, setHoveredTripSlug] = useState<string | null>(null);

  const regionTabs: MegaMenuTab[] = useMemo(() => {
    const popularTripsRaw = navTrips.filter(
      (t) =>
        Boolean(t.region) &&
        (t.categories.includes("trekking") ||
          t.categories.includes("short-trek"))
    );
    const popularTrips =
      popularTripsRaw.length > 0
        ? popularTripsRaw
        : navTrips.filter((t) => Boolean(t.region));

    const tabs: MegaMenuTab[] = [
      {
        id: "popular",
        label: "Popular treks",
        href: "/destinations",
        count: popularTrips.length,
        subtitle: `${popularTrips.length} curated trekking routes led by our local Himalayan crew`,
        exploreLabel: "Explore treks",
        fallbackImage: resolveMediaUrl(
          popularTrips[0]?.image,
          REDESIGN_MEDIA.tripKhumbu
        ),
        trips: popularTrips,
      },
    ];

    regions.forEach((r, idx) => {
      const trips = navTrips.filter((t) => t.region === r.slug);
      tabs.push({
        id: r.slug,
        label: r.name,
        href: `/destinations/region/${encodeURIComponent(r.slug)}`,
        count: trips.length,
        subtitle:
          r.blurb?.trim() ||
          `${trips.length} guided ${
            trips.length === 1 ? "route" : "routes"
          } led by our Kathmandu Sherpa crew`,
        exploreLabel: "Explore region",
        fallbackImage: resolveMediaUrl(
          r.heroImage || trips[0]?.image,
          getFallbackTripImage(idx)
        ),
        trips,
      });
    });

    return tabs;
  }, [navTrips, regions]);

  const activityTabs: MegaMenuTab[] = useMemo(() => {
    const tabs: MegaMenuTab[] = [
      {
        id: "all",
        label: "Popular trips",
        href: "/destinations",
        count: navTrips.length,
        subtitle: `${navTrips.length} curated Himalayan journeys across all travel styles`,
        exploreLabel: "Explore all trips",
        fallbackImage: resolveMediaUrl(
          navTrips[0]?.image,
          REDESIGN_MEDIA.tripKhumbu
        ),
        trips: navTrips,
      },
    ];

    categories.forEach((cat, idx) => {
      const trips = navTrips.filter((t) => t.categories.includes(cat.slug));
      tabs.push({
        id: cat.slug,
        label: cat.name,
        href: `/destinations/category/${encodeURIComponent(cat.slug)}`,
        count: trips.length,
        subtitle:
          cat.blurb?.trim() ||
          `${trips.length} guided ${
            trips.length === 1 ? "departure" : "departures"
          } in ${cat.name}`,
        exploreLabel: "Explore activity",
        fallbackImage: resolveMediaUrl(
          cat.heroImage || trips[0]?.image,
          getFallbackTripImage(idx)
        ),
        groupByRegion: Boolean(cat.groupByRegion),
        trips,
      });
    });

    return tabs;
  }, [navTrips, categories]);

  const isRegions = activeMenu === "regions";
  const tabs = isRegions ? regionTabs : activityTabs;
  const activeTabId = isRegions ? selectedRegionTab : selectedActivityTab;
  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];

  const displayTrips = activeTab.trips.slice(0, 8);
  const groupedDisplayTrips = useMemo(() => {
    if (isRegions || !activeTab.groupByRegion || displayTrips.length === 0) {
      return null;
    }
    const buckets = new Map<string, { label: string; trips: NavTripDTO[] }>();
    for (const trip of displayTrips) {
      const key = trip.region || "other";
      const label = trip.region
        ? regionNameBySlug.get(trip.region) || trip.area || trip.region
        : "Signature Routes";
      const existing = buckets.get(key);
      if (existing) {
        existing.trips.push(trip);
      } else {
        buckets.set(key, { label, trips: [trip] });
      }
    }
    const groups = Array.from(buckets.values());
    return groups.length > 1 ? groups : null;
  }, [isRegions, activeTab.groupByRegion, displayTrips, regionNameBySlug]);
  const previewTrip =
    (hoveredTripSlug
      ? displayTrips.find((t) => t.slug === hoveredTripSlug)
      : null) ??
    displayTrips[0] ??
    null;

  const railItemPad = tabs.length > 6 ? "py-1.5" : "py-2";

  const handleTabHover = (tabId: string) => {
    setHoveredTripSlug(null);
    if (isRegions) {
      setSelectedRegionTab(tabId);
    } else {
      setSelectedActivityTab(tabId);
    }
  };

  const previewImg = previewTrip
    ? resolveMediaUrl(previewTrip.image, activeTab.fallbackImage)
    : activeTab.fallbackImage;

  return (
    <div
      data-mega-menu={activeMenu}
      className="glass-sunset w-[min(1040px,calc(100vw-2.5rem))] overflow-hidden rounded-3xl !bg-[rgba(236, 240, 235,0.88)] backdrop-blur-2xl border border-white/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_28px_64px_-16px_rgba(21, 32, 27,0.34)] grid grid-cols-[232px_minmax(0,1fr)_276px] min-h-[332px] text-[#15201B]"
    >
      {/* Left Navigation Rail */}
      <div className="bg-white/35 border-r border-white/60 p-4 flex flex-col justify-between">
        <div>
          <p className="px-2.5 pb-2 text-[11px] font-semibold uppercase tracking-[0.09em] text-[#62746A]">
            {isRegions ? "Nepal regions" : "Activities"}
          </p>
          <div className="space-y-1">
            {tabs.map((tab) => {
              const isSelected = tab.id === activeTab.id;
              return (
                <Link
                  key={tab.id}
                  href={tab.href}
                  onClick={onClose}
                  onMouseEnter={() => handleTabHover(tab.id)}
                  onFocus={() => handleTabHover(tab.id)}
                  data-mega-tab={tab.id}
                  data-active={isSelected ? "true" : "false"}
                  className={`flex items-center justify-between gap-2 rounded-xl px-3 ${railItemPad} text-[13px] transition-all duration-150 ${
                    isSelected
                      ? "bg-white/85 border border-white/95 shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_4px_12px_-4px_rgba(21, 32, 27,0.1)] text-[#15201B] font-semibold"
                      : "border border-transparent text-[#3A4A42] hover:bg-white/55 hover:text-[#15201B] font-medium"
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full bg-[#2D634E] shrink-0 transition-opacity ${
                        isSelected ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    <span className="truncate">{tab.label}</span>
                  </span>
                  <span
                    className={`tabular-meta text-[11.5px] shrink-0 ${
                      isSelected
                        ? "text-[#2D634E] font-semibold"
                        : "text-[#62746A]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Bottom Cross-Links ("Also explore") */}
        <div className="mt-4 pt-3 border-t border-[#15201B]/10 px-2.5 space-y-1">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#62746A]">
            Also explore
          </p>
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[12px] font-medium text-[#3A4A42]">
            {otherCountries.map((country) => (
              <span
                key={country.slug}
                className="inline-flex items-center gap-1.5"
              >
                <Link
                  href={`/destinations/country/${encodeURIComponent(
                    country.slug
                  )}`}
                  onClick={onClose}
                  className="hover:text-[#2D634E] transition-colors"
                >
                  {country.name}
                </Link>
                <span className="text-[#62746A]/50">·</span>
              </span>
            ))}
            <Link
              href="/destinations"
              onClick={onClose}
              className="hover:text-[#2D634E] transition-colors"
            >
              All trips
            </Link>
          </div>
        </div>
      </div>

      {/* Center Routes List */}
      <div className="bg-white/15 px-6 py-5 flex flex-col justify-between min-w-0">
        <div>
          <div className="flex items-start justify-between gap-3 border-b border-[#15201B]/10 pb-3.5">
            <div className="min-w-0">
              <h3 className="font-display text-[17px] font-bold text-[#15201B] tracking-[-0.02em] leading-snug truncate">
                {activeTab.label}
              </h3>
              <p className="mt-0.5 text-[12.5px] text-[#3A4A42] line-clamp-1">
                {activeTab.subtitle}
              </p>
            </div>
            <Link
              href={activeTab.href}
              onClick={onClose}
              className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#2D634E] hover:text-[#214D3C] whitespace-nowrap shrink-0 transition-colors pt-0.5"
            >
              <span>{activeTab.exploreLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {displayTrips.length > 0 ? (
            groupedDisplayTrips ? (
              <div className="space-y-3 pt-3.5 max-h-[248px] overflow-y-auto pr-1">
                {groupedDisplayTrips.map((group) => (
                  <div key={group.label} className="space-y-1">
                    <p className="px-3 text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#62746A]">
                      {group.label}
                    </p>
                    <div className="grid grid-cols-2 gap-x-5 gap-y-1">
                      {group.trips.map((trip) => {
                        const isPreviewed = previewTrip?.slug === trip.slug;
                        return (
                          <Link
                            key={trip.slug}
                            href={`/destinations/${trip.slug}`}
                            onClick={onClose}
                            onMouseEnter={() => setHoveredTripSlug(trip.slug)}
                            onFocus={() => setHoveredTripSlug(trip.slug)}
                            className={`group flex items-center justify-between gap-2.5 rounded-xl border px-3 py-1.5 transition-all ${
                              isPreviewed
                                ? "border-white/85 bg-white/70 shadow-2xs"
                                : "border-transparent hover:border-white/70 hover:bg-white/55"
                            }`}
                          >
                            <span className="truncate text-[13px] font-semibold text-[#15201B] group-hover:text-[#2D634E] transition-colors">
                              {trip.name}
                            </span>
                            <span className="tabular-meta text-[11px] font-medium text-[#62746A] shrink-0">
                              {trip.days}d
                              {trip.maxAltitude > 0
                                ? ` · ${trip.maxAltitude.toLocaleString("en-US")}m`
                                : ""}
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-5 gap-y-1 pt-3.5">
                {displayTrips.map((trip) => {
                  const isPreviewed = previewTrip?.slug === trip.slug;
                  return (
                    <Link
                      key={trip.slug}
                      href={`/destinations/${trip.slug}`}
                      onClick={onClose}
                      onMouseEnter={() => setHoveredTripSlug(trip.slug)}
                      onFocus={() => setHoveredTripSlug(trip.slug)}
                      className={`group flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2 transition-all ${
                        isPreviewed
                          ? "border-white/85 bg-white/70 shadow-2xs"
                          : "border-transparent hover:border-white/70 hover:bg-white/55"
                      }`}
                    >
                      <span className="truncate text-[13px] font-semibold text-[#15201B] group-hover:text-[#2D634E] transition-colors">
                        {trip.name}
                      </span>
                      <span className="tabular-meta text-[11px] font-medium text-[#62746A] shrink-0">
                        {trip.days}d
                        {trip.maxAltitude > 0
                          ? ` · ${trip.maxAltitude.toLocaleString("en-US")}m`
                          : ""}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )
          ) : (
            <div className="py-10 text-center text-[13px] text-[#3A4A42]">
              No published trips matched yet.{" "}
              <Link
                href={activeTab.href}
                onClick={onClose}
                className="font-semibold text-[#2D634E] underline underline-offset-4 hover:text-[#214D3C]"
              >
                View directory
              </Link>
            </div>
          )}
        </div>

        {/* Center Bottom Strip */}
        <div className="mt-4 pt-3.5 border-t border-[#15201B]/10 flex items-center justify-between gap-3">
          <span className="text-[12px] text-[#62746A] truncate">
            Private &amp; small-group departures from Kathmandu
          </span>
          <Link
            href={isRegions ? "/compare" : "/destinations"}
            onClick={onClose}
            className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#2D634E] hover:text-[#214D3C] whitespace-nowrap shrink-0 transition-colors"
          >
            <span>
              {isRegions ? "Compare all Nepal routes" : "Explore all packages"}
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Right Featured Preview Card */}
      <div className="bg-white/30 border-l border-white/60 p-4 flex flex-col">
        {previewTrip ? (
          <Link
            href={`/destinations/${previewTrip.slug}`}
            onClick={onClose}
            data-mega-preview={previewTrip.slug}
            className="group rounded-2xl border border-white/85 bg-white/65 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_10px_24px_-10px_rgba(21, 32, 27,0.14)] overflow-hidden flex flex-col h-full hover:bg-white/85 transition-all"
          >
            <div className="h-[148px] w-full shrink-0 overflow-hidden bg-[#162620]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewImg}
                alt={previewTrip.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
            </div>

            <div className="p-3.5 flex flex-col justify-between flex-1 gap-2.5">
              <div className="space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#2D634E] truncate">
                  {previewTrip.area || "Nepal"}
                </p>
                <h4 className="font-display text-[14.5px] font-bold text-[#15201B] leading-snug line-clamp-2 group-hover:text-[#2D634E] transition-colors">
                  {previewTrip.name}
                </h4>
                <p className="tabular-meta text-[11.5px] font-medium text-[#62746A]">
                  {previewTrip.days} {previewTrip.days === 1 ? "day" : "days"}
                  {previewTrip.maxAltitude > 0
                    ? ` · ${previewTrip.maxAltitude.toLocaleString("en-US")} m`
                    : ""}
                </p>
              </div>

              <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#2D634E] group-hover:translate-x-0.5 transition-transform">
                <span>View itinerary</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        ) : (
          <Link
            href={activeTab.href}
            onClick={onClose}
            className="group rounded-2xl border border-white/85 bg-white/65 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_10px_24px_-10px_rgba(21, 32, 27,0.14)] overflow-hidden flex flex-col h-full p-3.5 justify-between hover:bg-white/85 transition-all"
          >
            <div className="space-y-2.5">
              <div className="h-[132px] w-full rounded-xl overflow-hidden bg-[#162620]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeTab.fallbackImage}
                  alt={activeTab.label}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </div>
              <h4 className="font-display text-[14.5px] font-bold text-[#15201B] group-hover:text-[#2D634E] transition-colors">
                {activeTab.label}
              </h4>
              <p className="text-[12px] leading-relaxed text-[#3A4A42] line-clamp-2">
                {activeTab.subtitle}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#2D634E] pt-2">
              <span>{activeTab.exploreLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        )}
      </div>
    </div>
  );
}
