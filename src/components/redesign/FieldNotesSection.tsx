"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import GlassCard from "@/components/storefront/GlassCard";
import { REDESIGN_MEDIA, resolveMediaUrl } from "@/lib/media";
import type { BlogShowcaseConfigDTO } from "@/lib/types";
import TopographicContours from "./TopographicContours";
import { cleanEyebrow, formatDisplayDate, type RedesignPostDTO } from "./types";

export default function FieldNotesSection({
  config,
  posts,
}: {
  config: BlogShowcaseConfigDTO;
  posts: RedesignPostDTO[];
}) {
  const railRef = useRef<HTMLDivElement | null>(null);
  const dragState = useRef<{
    isDown: boolean;
    startX: number;
    scrollLeft: number;
    moved: boolean;
  }>({ isDown: false, startX: 0, scrollLeft: 0, moved: false });

  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const displayPosts = useMemo(() => {
    const byId = new Map(posts.map((p) => [p.id, p]));
    if (config.selectedPostIds.length > 0) {
      const picked = config.selectedPostIds
        .map((id) => byId.get(id))
        .filter((p): p is RedesignPostDTO => Boolean(p));
      if (picked.length > 0) return picked.slice(0, 8);
    }
    return posts.slice(0, 6);
  }, [posts, config.selectedPostIds]);

  const syncScrollControls = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    syncScrollControls();
    const raf = requestAnimationFrame(syncScrollControls);
    window.addEventListener("resize", syncScrollControls);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", syncScrollControls);
    };
  }, [syncScrollControls, displayPosts.length]);

  if (!config.enabled || displayPosts.length === 0) return null;

  function scrollRail(direction: -1 | 1) {
    const el = railRef.current;
    if (!el) return;
    const step = Math.max(320, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  }

  return (
    <section
      id="field-notes"
      className="relative z-[2] w-full overflow-hidden bg-[#EDF1EC] py-14 md:py-20"
    >
      <TopographicContours corners={["top-right", "bottom-left"]} />

      <div className="relative z-10 mx-auto max-w-[1160px] px-6 lg:px-10 space-y-7">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
              {cleanEyebrow(config.eyebrow, "Field Notes")}
            </p>
            <h2
              data-reveal-heading
              className="font-display text-[clamp(1.75rem,2.6vw,2.35rem)] font-bold leading-[1.12] tracking-[-0.028em] text-[#15201B]"
            >
              {config.title || "Stories from the High Trails"}
            </h2>
            {config.subtitle && (
              <p className="text-[14.5px] md:text-[15px] leading-[1.68] text-[#3A4A42]">
                {config.subtitle}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto shrink-0">
            {config.ctaLabel && (
              <Link
                href={config.ctaHref || "/blog"}
                className="glass-sunset inline-flex items-center gap-2 rounded-full px-4 py-2 text-[12px] font-semibold text-[#15201B] hover:bg-white/85 hover:text-[#2D634E] transition-colors shrink-0"
              >
                <span>{config.ctaLabel.replace(/\s*→\s*$/, "")}</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#2D634E] shrink-0" />
              </Link>
            )}

            {displayPosts.length > 3 && (
              <div className="hidden sm:flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => scrollRail(-1)}
                  disabled={!canPrev}
                  aria-label="Scroll articles left"
                  className="glass-sunset flex h-9 w-9 items-center justify-center rounded-full text-[#15201B] hover:bg-white/85 hover:text-[#2D634E] transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-default"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollRail(1)}
                  disabled={!canNext}
                  aria-label="Scroll articles right"
                  className="glass-sunset flex h-9 w-9 items-center justify-center rounded-full text-[#15201B] hover:bg-white/85 hover:text-[#2D634E] transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-default"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Single Horizontal Row of Uniform Liquid Glass Blog Cards */}
        <div
          ref={railRef}
          data-reveal-block
          onScroll={syncScrollControls}
          onMouseDown={(e) => {
            const el = railRef.current;
            if (!el) return;
            dragState.current = {
              isDown: true,
              startX: e.pageX - el.offsetLeft,
              scrollLeft: el.scrollLeft,
              moved: false,
            };
          }}
          onMouseMove={(e) => {
            const el = railRef.current;
            if (!el || !dragState.current.isDown) return;
            const x = e.pageX - el.offsetLeft;
            const walk = x - dragState.current.startX;
            if (Math.abs(walk) > 6) {
              dragState.current.moved = true;
            }
            el.scrollLeft = dragState.current.scrollLeft - walk;
          }}
          onMouseUp={() => {
            dragState.current.isDown = false;
          }}
          onMouseLeave={() => {
            dragState.current.isDown = false;
          }}
          className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden cursor-grab active:cursor-grabbing"
        >
          {displayPosts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              onClick={(e) => {
                if (dragState.current.moved) {
                  e.preventDefault();
                  dragState.current.moved = false;
                }
              }}
              className="group shrink-0 snap-start w-[84%] sm:w-[47%] lg:w-[calc((100%-2.5rem)/3)]"
            >
              <GlassCard
                variant="sunset"
                className="flex h-full flex-col overflow-hidden rounded-2xl"
              >
                {/* Top Photo Cover */}
                <div className="relative h-[190px] w-full shrink-0 overflow-hidden bg-[#162620]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={resolveMediaUrl(post.image, REDESIGN_MEDIA.blogGear)}
                    alt={post.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#15201B]/55 via-transparent to-[#15201B]/20" />
                  <span className="absolute left-3.5 top-3.5 inline-flex rounded-full border border-white/35 bg-[#15201B]/45 px-2.5 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-[0.10em] text-[#F1F5F2] backdrop-blur-md">
                    {post.category || "Field Dispatch"}
                  </span>
                </div>

                {/* Lower Frosted Liquid Glass Content Dock */}
                <div className="relative z-10 flex flex-1 flex-col justify-between gap-3 p-5">
                  <div className="space-y-1.5">
                    <div className="tabular-meta text-[11.5px] font-medium text-[#62746A]">
                      {post.readingTimeMin} min read ·{" "}
                      {formatDisplayDate(post.publishedAt)}
                    </div>
                    <h3 className="font-display text-[17.5px] sm:text-[18.5px] font-bold tracking-[-0.02em] leading-snug text-[#15201B] group-hover:text-[#2D634E] transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                    {post.excerpt && (
                      <p className="line-clamp-2 text-[13px] leading-[1.58] text-[#3A4A42]">
                        {post.excerpt}
                      </p>
                    )}
                  </div>

                  <div className="pt-2.5 border-t border-[#15201B]/8">
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#2D634E]">
                      <span>Read Dispatch</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </GlassCard>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
