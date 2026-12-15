"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  Search,
  Sparkles,
  User,
  X,
} from "lucide-react";
import TopographicContours from "@/components/redesign/TopographicContours";
import GlassCard from "@/components/storefront/GlassCard";
import SlidingGlassTabs from "@/components/storefront/SlidingGlassTabs";
import { REDESIGN_MEDIA, resolveMediaUrl } from "@/lib/media";
import type { JournalPostDTO } from "@/lib/types";

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });
  } catch {
    return "";
  }
}

export function BlogCatalogClient({
  posts,
  brandName,
}: {
  posts: JournalPostDTO[];
  brandName?: string;
}) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(posts.map((p) => p.category.trim()).filter(Boolean))
    );
    return ["All", ...unique];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      const catMatch =
        selectedCategory === "All" || post.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      const hay = [
        post.title,
        post.subtitle,
        post.excerpt,
        post.category,
        post.authorName,
        ...post.tags,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [posts, query, selectedCategory]);

  const isUnfiltered = query.trim() === "" && selectedCategory === "All";
  const featuredPost = isUnfiltered
    ? filteredPosts.find((p) => p.isFeatured) ?? filteredPosts[0] ?? null
    : null;
  const gridPosts = featuredPost
    ? filteredPosts.filter((p) => p.id !== featuredPost.id)
    : filteredPosts;

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#F3EAE2] text-[#211715] font-sans">
      <TopographicContours corners={["bottom-left", "top-right"]} />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[8%] h-[380px] w-[380px] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(232, 160, 122, 0.25) 0%, rgba(232, 160, 122, 0) 70%)",
        }}
      />

      {/* Editorial Header Band */}
      <div className="relative z-10 border-b border-[#211715]/8 pt-28 md:pt-32 pb-10">
        <div className="mx-auto max-w-[1160px] px-6 lg:px-10 space-y-4">
          <nav
            aria-label="Breadcrumb"
            className="text-xs font-medium flex flex-wrap items-center gap-2 text-[#78655E]"
          >
            <Link href="/" className="hover:text-[#A8432E] transition-colors">
              Home
            </Link>
            <span className="opacity-45">/</span>
            <span className="text-[#A8432E] font-semibold">Field Notes</span>
          </nav>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#A8432E]">
                Field Notes &amp; Trail Guides
              </p>
              <h1 className="font-display text-[clamp(2rem,3.6vw,2.9rem)] font-bold text-[#211715] tracking-[-0.03em] leading-[1.08]">
                Stories from the High Trails
              </h1>
              <p className="text-[14.5px] sm:text-[15px] text-[#4A3C37] leading-[1.68]">
                Route dispatches, altitude preparation guides, gear checklists,
                and mountain stories written by{" "}
                {brandName ? `${brandName}'s` : "our"} local Himalayan guides.
              </p>
            </div>

            <div className="glass-sunset tabular-meta inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-[#211715] shrink-0">
              <BookOpen className="h-3.5 w-3.5 text-[#A8432E] shrink-0" />
              <span>
                {posts.length} {posts.length === 1 ? "Dispatch" : "Dispatches"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 mx-auto max-w-[1160px] px-6 lg:px-10 py-10 pb-20 space-y-8">
        {/* Sliding Glass Category Filter + Search Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5">
          <SlidingGlassTabs
            ariaLabel="Filter field notes by category"
            items={categories.map((cat) => ({
              id: cat,
              label: cat,
              count:
                cat === "All"
                  ? posts.length
                  : posts.filter((p) => p.category === cat).length,
            }))}
            activeId={selectedCategory}
            onChange={setSelectedCategory}
          />

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#78655E]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search articles, topics, tags..."
              className="w-full rounded-full border border-white/85 bg-white/65 pl-10 pr-9 py-2 text-[13px] text-[#211715] placeholder:text-[#78655E] backdrop-blur-md focus:border-[#A8432E] focus:bg-white/90 focus:outline-none transition-all"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#78655E] hover:text-[#211715] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Empty State */}
        {filteredPosts.length === 0 ? (
          <GlassCard
            variant="sunset"
            hoverLift={false}
            className="max-w-lg mx-auto rounded-3xl p-10 text-center"
          >
            <div className="relative z-10 space-y-3">
              <div className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-[#A8432E]/12 text-[#A8432E]">
                <BookOpen className="h-5 w-5" />
              </div>
              <h2 className="font-display text-xl font-bold text-[#211715]">
                {posts.length === 0
                  ? "No Field Notes Published Yet"
                  : "No Matching Dispatches Found"}
              </h2>
              <p className="text-[14px] text-[#4A3C37] leading-relaxed">
                {posts.length === 0
                  ? "New trekking stories and mountain guides published from the Admin Blog Portal will appear here."
                  : "Try clearing your search filter or choosing another category to browse all stories."}
              </p>
              {posts.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setSelectedCategory("All");
                  }}
                  className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-[#A8432E] hover:bg-[#8C3422] px-5 py-2 text-xs font-semibold text-[#FFF8F2] transition-colors cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
            </div>
          </GlassCard>
        ) : (
          <>
            {/* Featured Lead Magazine Card */}
            {featuredPost && (
              <GlassCard
                as="article"
                variant="sunset"
                data-blog-featured="true"
                className="rounded-3xl"
              >
                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12">
                  <Link
                    href={`/blog/${featuredPost.slug}`}
                    className="relative lg:col-span-6 block aspect-[16/10] lg:aspect-auto lg:min-h-[340px] bg-[#2B1817] overflow-hidden"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={resolveMediaUrl(
                        featuredPost.image,
                        REDESIGN_MEDIA.blogGear
                      )}
                      alt={featuredPost.title}
                      className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.04]"
                    />
                  </Link>

                  <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-5">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#A8432E] px-2.5 py-0.5 text-[11px] font-semibold text-[#FFF8F2]">
                          <Sparkles className="h-3 w-3" />
                          <span>Featured</span>
                        </span>
                        <span className="rounded-full border border-white/80 bg-white/65 px-2.5 py-0.5 text-[11px] font-semibold text-[#A8432E]">
                          {featuredPost.category}
                        </span>
                      </div>

                      <h2 className="font-display text-2xl sm:text-[26px] font-bold tracking-[-0.025em] text-[#211715] leading-snug">
                        <Link
                          href={`/blog/${featuredPost.slug}`}
                          className="hover:text-[#A8432E] transition-colors"
                        >
                          {featuredPost.title}
                        </Link>
                      </h2>

                      {featuredPost.subtitle && (
                        <p className="text-[14.5px] font-medium text-[#4A3C37] leading-snug">
                          {featuredPost.subtitle}
                        </p>
                      )}

                      <p className="text-[14px] text-[#4A3C37] leading-relaxed line-clamp-3">
                        {featuredPost.excerpt}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#211715]/10 flex flex-wrap items-center justify-between gap-3">
                      <div className="tabular-meta flex flex-wrap items-center gap-3 text-xs font-medium text-[#78655E]">
                        <span className="inline-flex items-center gap-1">
                          <User className="h-3.5 w-3.5 text-[#A8432E]" />
                          {featuredPost.authorName}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#A8432E]" />
                          {formatDate(featuredPost.publishedAt)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-[#78655E]" />
                          {featuredPost.readingTimeMin} min read
                        </span>
                      </div>

                      <Link
                        href={`/blog/${featuredPost.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#A8432E] hover:bg-[#8C3422] px-4 py-2 text-xs font-semibold text-[#FFF8F2] transition-colors"
                      >
                        <span>Read Dispatch</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </GlassCard>
            )}

            {/* Magazine Cards Grid */}
            {gridPosts.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                {gridPosts.map((post) => (
                  <GlassCard
                    key={post.id}
                    as="article"
                    variant="sunset"
                    data-blog-card="true"
                    className="group flex flex-col justify-between rounded-2xl"
                  >
                    <div className="relative z-10">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="relative block aspect-[16/10] w-full bg-[#2B1817] overflow-hidden"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={resolveMediaUrl(
                            post.image,
                            REDESIGN_MEDIA.blogGear
                          )}
                          alt={post.title}
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                        />
                      </Link>

                      <div className="p-5 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#A8432E]">
                            {post.category}
                          </span>
                          <span className="tabular-meta inline-flex items-center gap-1 text-[11.5px] font-medium text-[#78655E]">
                            <Clock className="h-3 w-3" />
                            {post.readingTimeMin} min
                          </span>
                        </div>

                        <h2 className="font-display text-[17.5px] font-bold tracking-[-0.02em] text-[#211715] leading-snug">
                          <Link
                            href={`/blog/${post.slug}`}
                            className="hover:text-[#A8432E] transition-colors"
                          >
                            {post.title}
                          </Link>
                        </h2>

                        <p className="text-[13.5px] text-[#4A3C37] leading-relaxed line-clamp-3">
                          {post.excerpt}
                        </p>

                        {post.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {post.tags.slice(0, 3).map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full bg-white/60 border border-white/80 px-2.5 py-0.5 text-[10.5px] font-medium text-[#78655E]"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="relative z-10 border-t border-[#211715]/8 px-5 py-3 flex items-center justify-between gap-2">
                      <span className="tabular-meta text-[11.5px] font-medium text-[#78655E] truncate">
                        {post.authorName} · {formatDate(post.publishedAt)}
                      </span>
                      <Link
                        href={`/blog/${post.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#A8432E] hover:text-[#8C3422] transition-colors shrink-0"
                      >
                        <span>Read</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </GlassCard>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
