"use client";

import Link from "next/link";
import { useState, useMemo } from "react";
import {
  ArrowDownUp,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  ChevronsUpDown,
  Download,
  Eye,
  Filter,
  FolderX,
  ScrollText,
  Search,
  Waypoints,
  X,
} from "lucide-react";
import type { ArchiveEntryDTO } from "@/lib/types";
import { FieldIcon } from "@/components/site/FieldIcon";
import TopographicContours from "@/components/redesign/TopographicContours";
import GlassCard from "@/components/storefront/GlassCard";
import SlidingGlassTabs from "@/components/storefront/SlidingGlassTabs";
import { REDESIGN_MEDIA } from "@/lib/media";

const DECADES = [
  { id: "All", label: "All Decades" },
  { id: "1980s", label: "1980s" },
  { id: "1990s", label: "1990s" },
  { id: "2000s", label: "2000s" },
  { id: "2010s", label: "2010s" },
  { id: "2020s", label: "2020s" },
];

export function ArchiveClient({
  initialEntries,
}: {
  initialEntries: ArchiveEntryDTO[];
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeDecade, setActiveDecade] = useState<string>("All");
  const [sortAscending, setSortAscending] = useState(true);
  const [sortKey, setSortKey] = useState<"year" | "alt">("year");
  const [activeEntry, setActiveEntry] = useState<ArchiveEntryDTO | null>(null);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = initialEntries.filter((item) => {
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.region.toLowerCase().includes(q) ||
        item.subRegion.toLowerCase().includes(q) ||
        item.year.toString().includes(q);

      const matchesDecade =
        activeDecade === "All" || item.decade === activeDecade;

      return matchesQuery && matchesDecade;
    });

    return [...filtered].sort((a, b) => {
      let comparison = 0;
      if (sortKey === "year") {
        comparison = a.year - b.year;
      } else if (sortKey === "alt") {
        comparison = a.altitude - b.altitude;
      }
      return sortAscending ? comparison : -comparison;
    });
  }, [initialEntries, searchQuery, activeDecade, sortKey, sortAscending]);

  const handleExportCSV = () => {
    const headers = "Year,Name,Region,Pass,AltitudeMeters,Status\n";
    const rows = filteredEntries
      .map(
        (e) =>
          `"${e.year}","${e.name}","${e.region}","${e.passDetail}","${e.altitude}","${e.status}"`
      )
      .join("\n");
    const blob = new Blob([headers + rows], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "expedition_archive_log.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#ECF0EB] text-[#15201B]">
      <TopographicContours corners={["bottom-left", "top-right"]} />

      <div className="relative z-10 max-w-[1160px] mx-auto w-full px-6 lg:px-10 pt-28 md:pt-32 pb-20 space-y-10">
        {/* Header & Search */}
        <section className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                <span>Field Library &amp; Ledger</span>
                <span className="opacity-45">·</span>
                <span className="text-[#62746A]">Established 1984</span>
              </div>
              <h1 className="font-display text-[clamp(2rem,3.6vw,2.9rem)] font-bold tracking-[-0.03em] leading-[1.08] text-[#15201B]">
                Expedition History Archive
              </h1>
              <p className="text-[14.5px] md:text-[15px] text-[#3A4A42] leading-[1.68]">
                Four decades of documented traverses, weather telemetry logs,
                and high-pass route chronicles across the Nepal Himalaya.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="glass-sunset inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold text-[#15201B]">
                <Calendar
                  className="h-3.5 w-3.5 shrink-0 text-[#2D634E]"
                  aria-hidden="true"
                />
                <span>
                  Era:{" "}
                  <span className="text-[#2D634E]">
                    {activeDecade === "All" ? "All Years" : activeDecade}
                  </span>
                </span>
                <span className="tabular-meta ml-1 inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-[#2D634E] text-[#F7FAF7] text-[10.5px]">
                  {filteredEntries.length}
                </span>
              </div>
              <div className="hidden sm:inline-flex items-center gap-1 text-[#62746A] text-xs font-semibold">
                <ScrollText className="h-4 w-4 shrink-0 text-[#2D634E]" />
                <span>Est. 1984</span>
              </div>
            </div>
          </div>

          <div className="relative">
            <Search
              className="h-4.5 w-4.5 absolute left-4 top-1/2 -translate-y-1/2 text-[#62746A] pointer-events-none"
              aria-hidden="true"
            />
            <input
              className="w-full pl-11 pr-10 py-3 rounded-full bg-white/65 border border-white/85 text-[#15201B] placeholder:text-[#62746A] text-sm backdrop-blur-md focus:outline-none focus:border-[#2D634E] focus:bg-white/90 transition-all"
              id="archiveSearchInput"
              placeholder="Search past expeditions, years, or regions (e.g. Annapurna, 1984, Dolpo)..."
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear archive search"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#62746A] hover:text-[#15201B] cursor-pointer"
                onClick={() => setSearchQuery("")}
              >
                <X className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            )}
          </div>

          <SlidingGlassTabs
            ariaLabel="Filter archive by decade"
            items={DECADES}
            activeId={activeDecade}
            onChange={setActiveDecade}
          />
        </section>

        {/* Toolbar Strip */}
        <GlassCard
          variant="sunset"
          hoverLift={false}
          className="rounded-2xl px-5 py-3.5"
        >
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center flex-wrap gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#2D634E]" />
                <span
                  className="tabular-meta font-semibold text-[#15201B]"
                  id="recordCountLabel"
                >
                  {filteredEntries.length}{" "}
                  {filteredEntries.length === 1 ? "record" : "records"}
                </span>
              </div>
              <span className="text-[#62746A]/50">/</span>
              <div className="flex items-center gap-1.5 text-[#62746A] font-medium">
                <Filter className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>All decades · Altitude band · Region</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-white/85 bg-white/65 text-[#15201B] text-xs font-semibold hover:border-[#2D634E]/45 hover:text-[#2D634E] transition-colors cursor-pointer"
                id="sortToggleBtn"
                onClick={() => setSortAscending(!sortAscending)}
              >
                <ArrowDownUp
                  className="h-3.5 w-3.5 shrink-0 text-[#2D634E]"
                  aria-hidden="true"
                />
                <span>
                  {sortAscending ? "Chronological (Asc)" : "Chronological (Desc)"}
                </span>
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-white/85 bg-white/65 text-[#15201B] text-xs font-semibold hover:border-[#2D634E]/45 hover:text-[#2D634E] transition-colors cursor-pointer"
                title="Export Ledger as CSV"
                onClick={handleExportCSV}
              >
                <Download className="h-3.5 w-3.5 shrink-0 text-[#2D634E]" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>
        </GlassCard>

        {/* Historical Archive Ledger Table */}
        <GlassCard
          variant="sunset"
          hoverLift={false}
          className="rounded-3xl"
        >
          <div className="relative z-10 overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[740px]">
              <thead>
                <tr className="bg-white/55 text-[#62746A] text-[11px] font-semibold uppercase tracking-[0.09em] border-b border-[#15201B]/10">
                  <th className="py-4 px-6">Trek Title &amp; Region</th>
                  <th className="py-4 px-4">Status</th>
                  <th
                    className="py-4 px-4 cursor-pointer select-none hover:text-[#2D634E] transition-colors"
                    onClick={() => {
                      setSortKey("year");
                      setSortAscending(!sortAscending);
                    }}
                  >
                    <div className="inline-flex items-center gap-1">
                      <span>Year</span>
                      <ChevronsUpDown className="h-3.5 w-3.5 shrink-0" />
                    </div>
                  </th>
                  <th
                    className="py-4 px-4 cursor-pointer select-none hover:text-[#2D634E] transition-colors"
                    onClick={() => {
                      setSortKey("alt");
                      setSortAscending(!sortAscending);
                    }}
                  >
                    <div className="inline-flex items-center gap-1">
                      <span>Max Altitude</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                    </div>
                  </th>
                  <th className="py-4 px-6 text-right">Field Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#15201B]/8 text-[#15201B]">
                {filteredEntries.length > 0 ? (
                  filteredEntries.map((item) => (
                    <tr
                      key={item.id}
                      className="group hover:bg-white/55 transition-colors cursor-pointer"
                      onClick={() => setActiveEntry(item)}
                    >
                      <td className="py-4.5 px-6">
                        <div className="flex items-start gap-3">
                          <span className="mt-0.5 flex items-center justify-center w-8 h-8 rounded-full bg-white/75 border border-white text-[#2D634E]">
                            <FieldIcon
                              name={item.icon}
                              fallback="landscape"
                              className="h-4 w-4 shrink-0"
                            />
                          </span>
                          <div>
                            <div className="font-display text-[15.5px] font-bold text-[#15201B] group-hover:text-[#2D634E] transition-colors">
                              {item.name}
                            </div>
                            <div className="flex items-center gap-2 mt-0.5 text-[#62746A] text-xs font-medium">
                              <span>{item.subRegion}</span>
                              <span>·</span>
                              <span>{item.passDetail}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-4.5 px-4">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/65 border border-white/85 text-[11px] font-semibold text-[#3A4A42]">
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              item.status === "Archived"
                                ? "bg-[#2D634E]"
                                : "bg-[#88BFA1]"
                            }`}
                          />
                          {item.status}
                        </span>
                      </td>

                      <td className="py-4.5 px-4">
                        <span className="font-display tabular-meta text-[16px] font-bold text-[#15201B]">
                          {item.year}
                        </span>
                      </td>

                      <td className="py-4.5 px-4">
                        <div className="flex flex-col">
                          <span className="font-display tabular-meta text-[15px] font-bold text-[#2D634E]">
                            {item.altitude.toLocaleString("en-US")} m
                          </span>
                          <span className="tabular-meta text-[11px] text-[#62746A]">
                            {item.altitudeFt}
                          </span>
                        </div>
                      </td>

                      <td className="py-4.5 px-6 text-right">
                        <button
                          type="button"
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-white/85 bg-white/65 text-[#15201B] text-xs font-semibold hover:bg-[#2D634E] hover:border-[#2D634E] hover:text-[#F7FAF7] transition-all cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveEntry(item);
                          }}
                        >
                          <span>Field Notes</span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="p-12 text-center space-y-2.5">
                      <FolderX className="h-9 w-9 mx-auto text-[#2D634E]" />
                      <p className="font-display text-lg font-bold text-[#15201B]">
                        No historical logs match your parameters
                      </p>
                      <p className="text-sm text-[#62746A]">
                        Try adjusting search keywords or clearing active decade
                        filters.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </GlassCard>

        {/* Archival Folios & Relief Card */}
        <section className="space-y-6 pt-2">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                Photographic Index
              </p>
              <h2 className="font-display text-2xl sm:text-[28px] font-bold tracking-[-0.025em] text-[#15201B] mt-0.5">
                Expedition Folios &amp; Cartographic Relics
              </h2>
            </div>
            <p className="text-[13.5px] text-[#3A4A42] max-w-md leading-relaxed">
              Preserved topo charts, film scans, and weather station logbooks
              cataloged from early reconnaissance traverses.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <GlassCard as="article" variant="sunset" className="rounded-3xl p-4">
              <div className="relative z-10 flex h-full flex-col justify-between space-y-4">
                <div>
                  <div className="relative w-full h-52 rounded-2xl overflow-hidden bg-[#162620]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      className="w-full h-full object-cover transition-transform duration-700 group-hover/glass:scale-105"
                      alt="Annapurna North Face Traverse 1984"
                      src={REDESIGN_MEDIA.tripAnnapurna}
                    />
                    <span className="glass-dusk absolute top-3 left-3 px-3 py-1 rounded-full text-[#F1F5F2] text-[10.5px] font-semibold uppercase tracking-[0.09em]">
                      Folio · 1984
                    </span>
                  </div>
                  <div className="pt-4 space-y-1.5">
                    <h3 className="font-display text-lg font-bold text-[#15201B]">
                      Annapurna North Face Traverse
                    </h3>
                    <p className="text-[13.5px] text-[#3A4A42] leading-relaxed line-clamp-2">
                      Original 35mm slide scans from the first trans-ridge
                      geological study across the Annapurna massif.
                    </p>
                  </div>
                </div>
                <div className="pt-2 border-t border-[#15201B]/8 flex items-center justify-between text-xs font-semibold text-[#2D634E]">
                  <span>18 Archival Slides</span>
                  <Eye className="h-4 w-4 shrink-0" />
                </div>
              </div>
            </GlassCard>

            <GlassCard as="article" variant="sunset" className="rounded-3xl p-6">
              <div className="relative z-10 flex h-full flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-[#2D634E]/12 text-[#2D634E] text-[10.5px] font-semibold uppercase tracking-[0.09em]">
                      Cartography Profile
                    </span>
                    <span className="text-[11px] font-medium text-[#62746A]">
                      Log Ref #08-MAN
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#15201B]">
                    Manaslu &amp; Larkya Pass Relief
                  </h3>
                  <p className="text-[13.5px] text-[#3A4A42] leading-relaxed">
                    Reconstructed elevation gradient documenting glacial moraine
                    shifts between 2001 and 2024 surveys.
                  </p>
                </div>

                <div className="my-2 py-2 w-full">
                  <svg
                    className="w-full h-24 overflow-visible"
                    fill="none"
                    viewBox="0 0 320 90"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <defs>
                      <linearGradient
                        gradientUnits="userSpaceOnUse"
                        id="elevationGradReliefEmber"
                        x1="0"
                        x2="0"
                        y1="0"
                        y2="90"
                      >
                        <stop stopColor="#88BFA1" stopOpacity="0.35" />
                        <stop
                          offset="100%"
                          stopColor="#88BFA1"
                          stopOpacity="0.0"
                        />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0 75 Q 40 70 80 52 T 160 42 T 220 14 T 280 48 T 320 62 L 320 90 L 0 90 Z"
                      fill="url(#elevationGradReliefEmber)"
                    />
                    <path
                      d="M0 75 Q 40 70 80 52 T 160 42 T 220 14 T 280 48 T 320 62"
                      stroke="#2D634E"
                      strokeLinecap="round"
                      strokeWidth="2.4"
                    />
                    <circle cx="220" cy="14" fill="#2D634E" r="4.5" />
                    <text
                      fill="#2D634E"
                      fontSize="9.5"
                      fontWeight="700"
                      textAnchor="middle"
                      x="220"
                      y="7"
                    >
                      5,106 m (Larkya La)
                    </text>
                    <text fill="#62746A" fontSize="8.5" x="4" y="86">
                      Soti Khola (700m)
                    </text>
                    <text
                      fill="#62746A"
                      fontSize="8.5"
                      textAnchor="end"
                      x="316"
                      y="86"
                    >
                      Dharapani
                    </text>
                  </svg>
                </div>

                <div className="pt-2 border-t border-[#15201B]/8 flex items-center justify-between text-xs font-semibold text-[#2D634E]">
                  <span>Inspect Relief Contours</span>
                  <Waypoints className="h-4 w-4 shrink-0" />
                </div>
              </div>
            </GlassCard>

            <GlassCard as="article" variant="sunset" className="rounded-3xl p-4">
              <div className="relative z-10 flex h-full flex-col justify-between space-y-4">
                <div>
                  <div className="relative w-full h-52 rounded-2xl overflow-hidden bg-[#162620]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      className="w-full h-full object-cover transition-transform duration-700 group-hover/glass:scale-105"
                      alt="Khumbu Meteorological Diaries 1995"
                      src={REDESIGN_MEDIA.tripKhumbu}
                    />
                    <span className="glass-dusk absolute top-3 left-3 px-3 py-1 rounded-full text-[#F1F5F2] text-[10.5px] font-semibold uppercase tracking-[0.09em]">
                      Ledger · 1995
                    </span>
                  </div>
                  <div className="pt-4 space-y-1.5">
                    <h3 className="font-display text-lg font-bold text-[#15201B]">
                      Khumbu Meteorological Diaries
                    </h3>
                    <p className="text-[13.5px] text-[#3A4A42] leading-relaxed line-clamp-2">
                      Daily temperature logs, windward gusts, and barometric
                      readings recorded during the pre-monsoon window.
                    </p>
                  </div>
                </div>
                <div className="pt-2 border-t border-[#15201B]/8 flex items-center justify-between text-xs font-semibold text-[#2D634E]">
                  <span>Read Transcribed Text</span>
                  <BookOpen className="h-4 w-4 shrink-0" />
                </div>
              </div>
            </GlassCard>
          </div>
        </section>

        {/* Archival Statistics Ribbon */}
        <GlassCard
          variant="sunset"
          hoverLift={false}
          className="rounded-3xl p-6 sm:p-8"
        >
          <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { value: "40", label: "Years of Field Records" },
              { value: "5,755m", label: "Highest Pass Recorded" },
              { value: "14", label: "Protected Valleys" },
              { value: "1,480+", label: "Field Log Transcripts" },
            ].map((s) => (
              <div key={s.label} className="space-y-1">
                <span className="font-display tabular-meta text-2xl sm:text-3xl font-bold text-[#2D634E]">
                  {s.value}
                </span>
                <p className="text-xs font-semibold text-[#62746A]">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Field Note View Modal */}
      {activeEntry && (
        <div
          className="fixed inset-0 z-[70] bg-[#111C18]/70 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setActiveEntry(null)}
        >
          <div
            className="rounded-3xl border border-white/80 bg-[#ECF0EB]/95 backdrop-blur-2xl max-w-xl w-full p-7 sm:p-8 shadow-2xl space-y-5 relative text-[#15201B]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close field note"
              onClick={() => setActiveEntry(null)}
              className="absolute top-5 right-5 w-9 h-9 rounded-full border border-white/80 bg-white/70 flex items-center justify-center text-[#15201B] hover:bg-white cursor-pointer"
            >
              <X className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
            </button>

            <div>
              <span className="tabular-meta text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                Archival Folio #{activeEntry.year} · {activeEntry.status}
              </span>
              <h3 className="font-display text-2xl font-bold text-[#15201B] mt-1">
                {activeEntry.name}
              </h3>
              <p className="text-xs font-medium text-[#62746A] mt-0.5">
                {activeEntry.subRegion} · {activeEntry.passDetail}
              </p>
            </div>

            <div className="p-4 rounded-2xl border border-white/80 bg-white/60 text-sm text-[#3A4A42] leading-relaxed">
              {activeEntry.summary}
            </div>

            <div className="grid grid-cols-2 gap-3.5 text-center">
              <div className="p-3.5 rounded-2xl border border-white/80 bg-white/60">
                <span className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#62746A] block">
                  Peak Altitude
                </span>
                <strong className="font-display tabular-meta text-[#2D634E] text-base">
                  {activeEntry.altitude.toLocaleString("en-US")} m (
                  {activeEntry.altitudeFt})
                </strong>
              </div>
              <div className="p-3.5 rounded-2xl border border-white/80 bg-white/60">
                <span className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#62746A] block">
                  Survey Year
                </span>
                <strong className="font-display tabular-meta text-[#15201B] text-base">
                  {activeEntry.year} AD
                </strong>
              </div>
            </div>

            <div className="pt-1 flex gap-3">
              <Link
                href="/treks"
                className="flex-1 py-2.5 rounded-full bg-[#2D634E] hover:bg-[#214D3C] text-[#F7FAF7] text-xs font-semibold text-center transition-colors"
              >
                Find Equivalent Current Trek
              </Link>
              <button
                type="button"
                onClick={() => setActiveEntry(null)}
                className="px-5 py-2.5 rounded-full border border-white/85 bg-white/70 text-[#15201B] text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
