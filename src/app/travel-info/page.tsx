import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getVisibleTravelInfoNavPages } from "@/lib/data";

async function TravelInfoIndexContent() {
  const navItems = await getVisibleTravelInfoNavPages();
  if (navItems.length > 0) {
    redirect(`/travel-info/${encodeURIComponent(navItems[0].slug)}`);
  }

  return (
    <div className="min-h-[75vh] bg-[#ECF0EB] pt-28 flex flex-col items-center justify-center px-6 text-center">
      <div className="glass-sunset max-w-md rounded-3xl p-8 space-y-3">
        <h1 className="font-display text-2xl font-bold text-[#15201B]">
          Travel Information
        </h1>
        <p className="text-sm text-[#3A4A42] leading-relaxed">
          No public travel guides are currently listed. Explore our trekking
          packages or contact our team directly.
        </p>
        <Link
          href="/destinations"
          className="inline-flex items-center justify-center rounded-full bg-[#2D634E] hover:bg-[#214D3C] px-6 py-2.5 text-xs font-semibold text-[#F7FAF7] transition-colors"
        >
          Browse Destinations
        </Link>
      </div>
    </div>
  );
}

export default function TravelInfoIndexPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[75vh] bg-[#ECF0EB] flex items-center justify-center text-sm font-medium text-[#2D634E]">
          Loading travel information…
        </div>
      }
    >
      <TravelInfoIndexContent />
    </Suspense>
  );
}
