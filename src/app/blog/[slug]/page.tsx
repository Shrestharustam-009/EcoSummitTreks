import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { BlogPostView } from "@/components/blog/BlogPostView";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getJournalPostBySlug,
  getPublishedJournalPosts,
  getSiteSettings,
} from "@/lib/data";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildJournalMetadata,
} from "@/lib/seo";

export async function generateStaticParams() {
  const posts = await getPublishedJournalPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [post, settings] = await Promise.all([
    getJournalPostBySlug(slug),
    getSiteSettings(),
  ]);

  if (!post) {
    return {
      title: "Article Not Found",
      robots: { index: false, follow: false },
    };
  }

  return buildJournalMetadata(post, settings);
}

async function BlogArticleContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, settings, allPosts] = await Promise.all([
    getJournalPostBySlug(slug),
    getSiteSettings(),
    getPublishedJournalPosts(),
  ]);

  if (!post) {
    return (
      <div className="min-h-[75vh] bg-[#F3EAE2] pt-28 flex flex-col items-center justify-center px-6 text-center">
        <div className="glass-sunset max-w-md rounded-3xl p-8 space-y-3">
          <h1 className="font-display text-2xl font-bold text-[#211715]">
            Article Not Found
          </h1>
          <p className="text-[14px] text-[#4A3C37] leading-relaxed">
            This dispatch may have been moved or is not currently published.
          </p>
          <Link
            href="/blog"
            className="inline-flex items-center justify-center rounded-full bg-[#A8432E] hover:bg-[#8C3422] px-6 py-2.5 text-xs font-semibold text-[#FFF8F2] transition-colors"
          >
            Back to Field Notes
          </Link>
        </div>
      </div>
    );
  }

  const relatedPosts = allPosts.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <>
      <JsonLd data={buildArticleJsonLd(post, settings)} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Field Notes", path: "/blog" },
          { name: post.title, path: `/blog/${post.slug}` },
        ])}
      />
      <BlogPostView post={post} relatedPosts={relatedPosts} />
    </>
  );
}

export default function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[75vh] bg-[#F3EAE2] flex items-center justify-center text-sm font-medium text-[#A8432E]">
          Loading article…
        </div>
      }
    >
      <BlogArticleContent params={params} />
    </Suspense>
  );
}
