import { Suspense } from "react";
import prisma from "@/lib/prisma";
import { hasAdminPermission, requireAdmin } from "@/lib/auth/guards";
import { getHomepageConfig } from "@/lib/data";
import AdminHomepageClient from "@/components/admin/AdminHomepageClient";

async function AdminHomepageGate() {
  const auth = await requireAdmin({ permission: "trips:read" });
  const canWrite = hasAdminPermission(auth.admin.role, "trips:write");

  const [config, trips, regions, categories, posts, tripReviews] =
    await Promise.all([
      getHomepageConfig(),
      prisma.trip.findMany({
        orderBy: [{ isFeatured: "desc" }, { featuredOrder: "asc" }, { name: "asc" }],
        select: {
          id: true,
          slug: true,
          name: true,
          area: true,
          country: true,
          categories: true,
          days: true,
          price: true,
          priceUsd: true,
          image: true,
          isPublished: true,
          isFeatured: true,
          badge: true,
        },
      }),
      prisma.destinationRegion.findMany({
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        select: {
          id: true,
          slug: true,
          name: true,
          countryId: true,
          countrySlug: true,
          blurb: true,
          heroImage: true,
          sortOrder: true,
          isActive: true,
        },
      }),
      prisma.tripCategory.findMany({
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        select: {
          id: true,
          slug: true,
          name: true,
          blurb: true,
          heroImage: true,
          groupByRegion: true,
          sortOrder: true,
          isActive: true,
        },
      }),
      prisma.journalPost.findMany({
        orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
        select: {
          id: true,
          slug: true,
          title: true,
          category: true,
          image: true,
          isPublished: true,
          isFeatured: true,
          publishedAt: true,
          readingTimeMin: true,
        },
      }),
      prisma.tripReview.findMany({
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          tripId: true,
          authorName: true,
          authorCountry: true,
          rating: true,
          title: true,
          comment: true,
          verified: true,
          isPublished: true,
          createdAt: true,
          trip: {
            select: {
              name: true,
              slug: true,
            },
          },
        },
      }),
    ]);

  return (
    <AdminHomepageClient
      admin={{
        id: auth.admin.id,
        email: auth.admin.email,
        name: auth.admin.name,
        role: auth.admin.role,
      }}
      permissions={auth.permissions}
      canWrite={canWrite}
      initialConfig={config}
      trips={trips}
      regions={regions}
      categories={categories}
      posts={posts.map((p) => ({
        ...p,
        publishedAt: p.publishedAt.toISOString(),
      }))}
      tripReviews={tripReviews.map((r) => ({
        id: r.id,
        tripId: r.tripId,
        tripName: r.trip.name,
        tripSlug: r.trip.slug,
        authorName: r.authorName,
        authorCountry: r.authorCountry,
        rating: r.rating,
        title: r.title,
        comment: r.comment,
        verified: r.verified,
        isPublished: r.isPublished,
        createdAt: r.createdAt.toISOString(),
      }))}
    />
  );
}

export default function AdminHomepagePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] font-sans text-sm font-medium text-[#104b87]">
          Loading Homepage Studio...
        </div>
      }
    >
      <AdminHomepageGate />
    </Suspense>
  );
}
