"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { TripCard } from "@/components/destinations/TripCard";
import type { TripDTO } from "@/lib/types";

function buildPageRange(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }

  const pages: (number | "ellipsis")[] = [1];

  if (current > 3) {
    pages.push("ellipsis");
  }

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }

  if (current < total - 2) {
    pages.push("ellipsis");
  }

  pages.push(total);
  return pages;
}

export function PaginatedTripGrid({
  trips,
  pageSize = 6,
  variant = "showcase",
}: {
  trips: TripDTO[];
  pageSize?: number;
  variant?: "default" | "showcase";
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const gridTopRef = useRef<HTMLDivElement | null>(null);

  const totalPages = Math.max(1, Math.ceil(trips.length / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);

  // Respect ?page=N if a visitor opens a paginated URL directly
  useEffect(() => {
    if (typeof window === "undefined" || totalPages <= 1) return;
    const raw = new URLSearchParams(window.location.search).get("page");
    if (!raw) return;
    const parsed = Number.parseInt(raw, 10);
    if (Number.isFinite(parsed) && parsed >= 1 && parsed <= totalPages) {
      setCurrentPage(parsed);
    }
  }, [totalPages]);

  const startIndex = (safePage - 1) * pageSize;
  const visibleTrips = useMemo(
    () => trips.slice(startIndex, startIndex + pageSize),
    [trips, startIndex, pageSize]
  );

  const pageItems = useMemo(
    () => buildPageRange(safePage, totalPages),
    [safePage, totalPages]
  );

  function goToPage(nextPage: number) {
    const clamped = Math.min(Math.max(1, nextPage), totalPages);
    if (clamped === safePage) return;

    setCurrentPage(clamped);

    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (clamped === 1) {
        url.searchParams.delete("page");
      } else {
        url.searchParams.set("page", String(clamped));
      }
      window.history.replaceState(null, "", url.toString());
    }

    if (gridTopRef.current) {
      gridTopRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  const rangeStart = startIndex + 1;
  const rangeEnd = Math.min(startIndex + visibleTrips.length, trips.length);

  return (
    <div ref={gridTopRef} className="scroll-mt-28 space-y-6">
      {/* 3-Column Balanced Liquid Glass Grid */}
      <div
        data-region-trip-grid="true"
        className="grid gap-5 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
      >
        {visibleTrips.map((trip, i) => (
          <TripCard
            key={trip.slug}
            trip={trip}
            index={startIndex + i}
            variant={variant}
          />
        ))}
      </div>

      {/* Pagination Bar (shown automatically whenever trips exceed one page) */}
      {totalPages > 1 && (
        <nav
          aria-label="Packages pagination"
          data-region-pagination="true"
          className="glass-sunset rounded-2xl px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3"
        >
          <p className="tabular-meta text-[12.5px] text-[#3A4A42]">
            Showing{" "}
            <span className="font-semibold text-[#15201B]">
              {rangeStart}–{rangeEnd}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-[#15201B]">{trips.length}</span>{" "}
            {trips.length === 1 ? "package" : "packages"}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <button
              type="button"
              onClick={() => goToPage(safePage - 1)}
              disabled={safePage === 1}
              aria-label="Previous page"
              className="inline-flex items-center gap-1 rounded-full border border-white/75 bg-white/60 px-3.5 py-1.5 text-xs font-semibold text-[#15201B] transition-colors hover:border-[#2D634E]/45 hover:text-[#2D634E] disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Previous</span>
            </button>

            {pageItems.map((item, idx) =>
              item === "ellipsis" ? (
                <span
                  key={`ellipsis-${idx}`}
                  className="px-2 text-xs text-[#62746A] select-none"
                  aria-hidden="true"
                >
                  …
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  onClick={() => goToPage(item)}
                  aria-current={item === safePage ? "page" : undefined}
                  aria-label={`Page ${item}`}
                  className={`tabular-meta min-w-[34px] h-[34px] rounded-full px-2.5 text-xs font-semibold transition-all cursor-pointer ${
                    item === safePage
                      ? "bg-[#2D634E] text-[#F7FAF7] shadow-sm"
                      : "border border-white/75 bg-white/60 text-[#3A4A42] hover:border-[#2D634E]/45 hover:text-[#2D634E]"
                  }`}
                >
                  {item}
                </button>
              )
            )}

            <button
              type="button"
              onClick={() => goToPage(safePage + 1)}
              disabled={safePage === totalPages}
              aria-label="Next page"
              className="inline-flex items-center gap-1 rounded-full border border-white/75 bg-white/60 px-3.5 py-1.5 text-xs font-semibold text-[#15201B] transition-colors hover:border-[#2D634E]/45 hover:text-[#2D634E] disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}
