"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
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
  const displayPosts = useMemo(() => {
    const byId = new Map(posts.map((p) => [p.id, p]));
    if (config.selectedPostIds.length > 0) {
      const picked = config.selectedPostIds
        .map((id) => byId.get(id))
        .filter((p): p is RedesignPostDTO => Boolean(p));
      if (picked.length > 0) return picked.slice(0, 3);
    }
    return posts.slice(0, 3);
  }, [posts, config.selectedPostIds]);

  if (!config.enabled || displayPosts.length === 0) return null;

  const featured = displayPosts[0];
  const secondary = displayPosts.slice(1, 3);

  return (
    <section
      id="field-notes"
      className="relative z-[2] w-full overflow-hidden bg-[#F3EAE2] py-14 md:py-20"
    >
      <TopographicContours corners={["top-right", "bottom-left"]} />

      <div className="relative z-10 mx-auto max-w-[1160px] px-6 lg:px-10 space-y-7">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.11em] text-[#A8432E]">
              {cleanEyebrow(config.eyebrow, "Field Notes")}
            </p>
            <h2
              data-reveal-heading
              className="font-display text-[clamp(1.75rem,2.6vw,2.35rem)] font-bold leading-[1.12] tracking-[-0.028em] text-[#211715]"
            >
              {config.title || "Stories from the High Trails"}
            </h2>
            {config.subtitle && (
              <p className="text-[14.5px] md:text-[15px] leading-[1.68] text-[#4A3C37]">
                {config.subtitle}
              </p>
            )}
          </div>

          {config.ctaLabel && (
            <Link
              href={config.ctaHref || "/blog"}
              className="glass-sunset inline-flex items-center gap-2 self-start sm:self-auto rounded-full px-4 py-2 text-[12px] font-semibold text-[#211715] hover:bg-white/85 hover:text-[#A8432E] transition-colors shrink-0"
            >
              <span>{config.ctaLabel.replace(/\s*→\s*$/, "")}</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#A8432E] shrink-0" />
            </Link>
          )}
        </div>

        {/* Compact 60/40 Magazine Grid */}
        <div
          data-reveal-block
          className="grid grid-cols-1 gap-5 lg:grid-cols-12"
        >
          {/* Left 7 cols: Featured Story Card */}
          <Link
            href={`/blog/${featured.slug}`}
            className="group lg:col-span-7"
          >
            <GlassCard
              variant="sunset"
              className="flex h-full min-h-[330px] lg:min-h-[350px] flex-col justify-between rounded-2xl p-5 sm:p-6"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolveMediaUrl(featured.image, REDESIGN_MEDIA.blogGear)}
                alt={featured.title}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#211715]/78 via-[#211715]/24 to-[#211715]/52" />

              <div className="relative z-10 space-y-2 max-w-md">
                <h3 className="font-display text-[20px] sm:text-[22px] font-bold tracking-[-0.02em] leading-snug text-[#FFF9F4] group-hover:text-[#F4D0BC] transition-colors">
                  {featured.title}
                </h3>
                <div className="tabular-meta text-[11.5px] font-medium text-[#F5EDE4]/82">
                  {featured.category || "Field Guide"} ·{" "}
                  {formatDisplayDate(featured.publishedAt)} ·{" "}
                  {featured.readingTimeMin} min read
                </div>
                {featured.excerpt && (
                  <p className="line-clamp-2 text-[13px] leading-[1.58] text-[#F5EDE4]/90">
                    {featured.excerpt}
                  </p>
                )}
              </div>

              <div className="glass-sunset relative z-10 flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[12.5px] font-semibold text-[#211715] group-hover:bg-white/82 group-hover:text-[#A8432E] transition-all">
                <span>Read Dispatch</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#A8432E] transition-transform duration-300 group-hover:translate-x-0.5" />
              </div>
            </GlassCard>
          </Link>

          {/* Right 5 cols: 2 Compact Liquid Glass Story Cards */}
          {secondary.length > 0 && (
            <div className="lg:col-span-5 flex flex-col gap-5">
              {secondary.map((post) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="group flex-1"
                >
                  <GlassCard
                    variant="sunset"
                    className="flex h-full flex-col justify-between rounded-2xl p-5"
                  >
                    <div className="relative z-10 space-y-1.5">
                      <span className="inline-block font-sans text-[10.5px] font-semibold uppercase tracking-[0.11em] text-[#A8432E]">
                        {post.category || "Trail Log"}
                      </span>
                      <h3 className="font-display text-[17px] sm:text-[18px] font-bold tracking-[-0.02em] leading-snug text-[#211715] group-hover:text-[#A8432E] transition-colors">
                        {post.title}
                      </h3>
                      <div className="tabular-meta text-[11.5px] font-medium text-[#78655E]">
                        {post.readingTimeMin} min read ·{" "}
                        {formatDisplayDate(post.publishedAt)}
                      </div>
                    </div>

                    <div className="relative z-10 mt-3 pt-2.5 border-t border-[#211715]/8">
                      <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#A8432E]">
                        <span>View Article</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </GlassCard>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
