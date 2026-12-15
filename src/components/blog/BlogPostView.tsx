import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  Compass,
  Tag,
  User,
} from "lucide-react";
import TopographicContours from "@/components/redesign/TopographicContours";
import GlassCard from "@/components/storefront/GlassCard";
import {
  extractMarkdownHeadings,
  renderBlogMarkdown,
} from "@/lib/blog-markdown";
import { REDESIGN_MEDIA, resolveMediaUrl } from "@/lib/media";
import type { JournalPostDTO } from "@/lib/types";

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    });
  } catch {
    return "";
  }
}

export function BlogPostView({
  post,
  relatedPosts,
}: {
  post: JournalPostDTO;
  relatedPosts: JournalPostDTO[];
}) {
  const headings = extractMarkdownHeadings(post.content);
  const hasToc = headings.length >= 2;
  const publishedDisplay = formatDate(post.publishedAt);
  const heroSrc = post.image
    ? resolveMediaUrl(post.image, REDESIGN_MEDIA.blogGear)
    : null;

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#EDF1EC] text-[#15201B] font-sans">
      <TopographicContours corners={["bottom-left", "top-right"]} />

      {/* Editorial Header */}
      <div className="relative z-10 border-b border-[#15201B]/8 pt-28 md:pt-32 pb-10">
        <div className="mx-auto max-w-[1160px] px-6 lg:px-10 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav
              aria-label="Breadcrumb"
              className="text-xs font-medium flex flex-wrap items-center gap-2 text-[#62746A]"
            >
              <Link href="/" className="hover:text-[#2D634E] transition-colors">
                Home
              </Link>
              <span className="opacity-45">/</span>
              <Link
                href="/blog"
                className="hover:text-[#2D634E] transition-colors"
              >
                Field Notes
              </Link>
              <span className="opacity-45">/</span>
              <span className="text-[#2D634E] font-semibold line-clamp-1">
                {post.title}
              </span>
            </nav>

            <Link
              href="/blog"
              className="glass-sunset inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#15201B] hover:text-[#2D634E] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Field Notes</span>
            </Link>
          </div>

          <div className="space-y-3 max-w-4xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#2D634E] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.09em] text-[#F7FAF7]">
                {post.category}
              </span>
              <span className="glass-sunset tabular-meta inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-[#3A4A42]">
                <Clock className="h-3.5 w-3.5 text-[#2D634E]" />
                <span>{post.readingTimeMin} min read</span>
              </span>
            </div>

            <h1 className="font-display text-[clamp(2rem,3.8vw,3rem)] font-bold text-[#15201B] tracking-[-0.03em] leading-[1.08]">
              {post.title}
            </h1>

            {post.subtitle && (
              <p className="text-[15.5px] sm:text-[17px] text-[#3A4A42] leading-[1.68]">
                {post.subtitle}
              </p>
            )}
          </div>

          <div className="tabular-meta pt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#62746A] border-t border-[#15201B]/8">
            <span className="inline-flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-[#2D634E]" />
              <span>
                By <strong className="text-[#15201B]">{post.authorName}</strong>
                {post.authorRole ? ` · ${post.authorRole}` : ""}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#2D634E]" />
              <span>Published {publishedDisplay}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Article Body */}
      <article className="relative z-10 mx-auto max-w-[1160px] px-6 lg:px-10 py-10 pb-20 space-y-8">
        {heroSrc && (
          <div className="rounded-3xl border border-white/80 bg-[#162620] overflow-hidden shadow-[0_20px_50px_-16px_rgba(18, 36, 28,0.2)] aspect-[16/9] max-h-[480px] w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={heroSrc}
              alt={post.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div
          className={
            hasToc
              ? "grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-8 items-start"
              : "max-w-3xl mx-auto"
          }
        >
          {/* Main Reading Glass Card */}
          <GlassCard
            variant="sunset"
            hoverLift={false}
            className="rounded-3xl p-6 sm:p-10"
          >
            <div className="relative z-10 space-y-6">
              {post.excerpt && (
                <p className="rounded-2xl border border-white/85 bg-white/60 px-5 py-4 text-[15px] sm:text-[16px] font-medium text-[#15201B] leading-[1.68]">
                  {post.excerpt}
                </p>
              )}

              <div className="space-y-4">
                {renderBlogMarkdown(post.content)}
              </div>

              {post.tags.length > 0 && (
                <div className="pt-6 border-t border-[#15201B]/10 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.09em] text-[#62746A] mr-1">
                    <Tag className="h-3.5 w-3.5 text-[#2D634E]" />
                    Tags:
                  </span>
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-white/65 border border-white/85 px-3 py-1 text-xs font-medium text-[#3A4A42]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Author Box */}
              <div className="rounded-2xl border border-white/85 bg-white/55 p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#2D634E]">
                    Written By
                  </p>
                  <p className="font-display text-[16px] font-bold text-[#15201B]">
                    {post.authorName}
                  </p>
                  {post.authorRole && (
                    <p className="text-xs text-[#62746A]">{post.authorRole}</p>
                  )}
                </div>
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/85 bg-white/80 hover:border-[#2D634E]/45 hover:text-[#2D634E] px-4 py-2 text-xs font-semibold text-[#15201B] transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>More Dispatches</span>
                </Link>
              </div>
            </div>
          </GlassCard>

          {/* Sticky Right Sidebar (TOC + Plan Trek CTA) */}
          {hasToc && (
            <aside className="space-y-5 lg:sticky lg:top-24">
              <GlassCard
                variant="sunset"
                hoverLift={false}
                className="rounded-2xl p-5"
              >
                <div className="relative z-10 space-y-3">
                  <h2 className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                    In This Article
                  </h2>
                  <nav className="space-y-1.5">
                    {headings.map((h) => (
                      <a
                        key={h.id}
                        href={`#${h.id}`}
                        className={`block rounded-lg py-1 text-[13px] leading-snug transition-colors hover:text-[#2D634E] ${
                          h.level === 3
                            ? "pl-3 text-[#62746A]"
                            : "font-semibold text-[#15201B]"
                        }`}
                      >
                        {h.text}
                      </a>
                    ))}
                  </nav>
                </div>
              </GlassCard>

              <GlassCard
                variant="sunset"
                hoverLift={false}
                className="rounded-2xl p-5"
              >
                <div className="relative z-10 space-y-3">
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                    <Compass className="h-3.5 w-3.5" />
                    <span>Plan Your Trek</span>
                  </p>
                  <p className="text-[13px] text-[#3A4A42] leading-relaxed">
                    Explore guided routes across Everest, Annapurna, Manaslu,
                    and Langtang with local mountain experts.
                  </p>
                  <div className="flex flex-col gap-2 pt-1">
                    <Link
                      href="/destinations"
                      className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#2D634E] hover:bg-[#214D3C] px-4 py-2.5 text-xs font-semibold text-[#F7FAF7] transition-colors"
                    >
                      <span>Browse Destinations</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href="/contact"
                      className="inline-flex items-center justify-center rounded-full border border-white/85 bg-white/65 px-4 py-2 text-xs font-semibold text-[#15201B] hover:border-[#2D634E]/45 hover:text-[#2D634E] transition-colors"
                    >
                      Talk to a Guide
                    </Link>
                  </div>
                </div>
              </GlassCard>
            </aside>
          )}
        </div>

        {/* Related Blog Posts */}
        {relatedPosts.length > 0 && (
          <section className="pt-6 border-t border-[#15201B]/10 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#15201B]">
                More Field Notes
              </h2>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#2D634E] hover:underline"
              >
                <span>View All</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {relatedPosts.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/blog/${rel.slug}`}
                  className="group block h-full"
                >
                  <GlassCard
                    variant="sunset"
                    className="flex h-full flex-col justify-between rounded-2xl"
                  >
                    <div className="relative z-10">
                      <div className="aspect-[16/10] w-full bg-[#162620] overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={resolveMediaUrl(
                            rel.image,
                            REDESIGN_MEDIA.blogGear
                          )}
                          alt={rel.title}
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                        />
                      </div>
                      <div className="p-5 space-y-2">
                        <span className="text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#2D634E]">
                          {rel.category}
                        </span>
                        <h3 className="font-display text-[16.5px] font-bold text-[#15201B] group-hover:text-[#2D634E] transition-colors leading-snug">
                          {rel.title}
                        </h3>
                        <p className="text-[13px] text-[#3A4A42] line-clamp-2 leading-relaxed">
                          {rel.excerpt}
                        </p>
                      </div>
                    </div>
                    <div className="relative z-10 border-t border-[#15201B]/8 px-5 py-3 text-xs font-medium text-[#62746A] tabular-meta">
                      {rel.readingTimeMin} min read
                    </div>
                  </GlassCard>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
