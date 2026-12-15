"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type {
  GoogleReviewsPayloadDTO,
  HomepageConfigDTO,
  SiteSettingDTO,
  TripCategoryDTO,
} from "@/lib/types";
import AltitudeMeter from "./AltitudeMeter";
import HeroScrollScene from "./HeroScrollScene";
import AboutSection from "./AboutSection";
import CategoryTripsSlider from "./CategoryTripsSlider";
import WhyTravelSection from "./WhyTravelSection";
import LuxuryTripsSection from "./LuxuryTripsSection";
import FieldNotesSection from "./FieldNotesSection";
import ReviewsAndBookingSection from "./ReviewsAndBookingSection";
import GoodwillSection from "./GoodwillSection";
import type {
  RedesignPostDTO,
  RedesignTripCardDTO,
  RedesignTripReviewDTO,
} from "./types";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function RedesignHomepageClient({
  homepageConfig,
  settings,
  trips,
  categories,
  posts,
  tripReviews,
  googleData,
}: {
  homepageConfig: HomepageConfigDTO;
  settings: SiteSettingDTO;
  trips: RedesignTripCardDTO[];
  categories: TripCategoryDTO[];
  posts: RedesignPostDTO[];
  tripReviews: RedesignTripReviewDTO[];
  googleData: GoogleReviewsPayloadDTO | null;
}) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const brandName = homepageConfig.brandShortName || settings.siteName;
  const whatsappNumber =
    settings.bookingWhatsappNumber ||
    settings.whatsappNumber ||
    settings.contactPhone;

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const headings = gsap.utils.toArray<HTMLElement>(
          "[data-reveal-heading]",
          root
        );
        for (const el of headings) {
          gsap.fromTo(
            el,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.8,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: el,
                start: "top 88%",
                once: true,
              },
            }
          );
        }

        const blocks = gsap.utils.toArray<HTMLElement>(
          "[data-reveal-block]",
          root
        );
        for (const el of blocks) {
          gsap.fromTo(
            el,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.85,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: el,
                start: "top 86%",
                once: true,
              },
            }
          );
        }

        // Weighted atmospheric photo settle: scale(1.06 -> 1.0) on scroll entry
        const photos = gsap.utils.toArray<HTMLElement>(
          "[data-photo-settle]",
          root
        );
        for (const el of photos) {
          gsap.fromTo(
            el,
            { scale: 1.06 },
            {
              scale: 1,
              duration: 1.15,
              ease: "power2.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: el,
                start: "top 88%",
                once: true,
              },
            }
          );
        }
      });

      return () => mm.revert();
    },
    { scope: rootRef }
  );

  return (
    <div ref={rootRef} className="relative w-full overflow-x-clip bg-[#F4E9E0]">
      <AltitudeMeter />

      {/* 0. Pinned Daylight-to-Alpenglow Hero Choreography */}
      <HeroScrollScene
        eyebrow={homepageConfig.heroEyebrow}
        headline={homepageConfig.heroHeadline}
        subtitle={homepageConfig.heroSubtitle}
        brandName={brandName}
      />

      {/* 1. About Us (#F4E9E0 Alpenglow Ivory) */}
      <AboutSection config={homepageConfig} />

      {/* 2. Categories Header + Horizontal Card Slider (#ECDDD2 Dusty Sunset Sand) */}
      <CategoryTripsSlider
        config={homepageConfig.categoryShowcaseConfig}
        categories={categories}
        trips={trips}
      />

      {/* 3. Why Travel With {Brand Name} (#EFE2D8 Warm Sunlit Clay) */}
      <WhyTravelSection
        config={homepageConfig.whyTravelConfig}
        brandName={brandName}
      />

      {/* 4. Luxury Trips (Warm Alpenglow Canvas + Nepal Heritage Architectural Vector Backdrop) */}
      <LuxuryTripsSection
        config={homepageConfig.luxuryTripsConfig}
        trips={trips}
      />

      {/* 5. Blog Posts / Field Notes (#F3EAE2 Warm Sunlit Stone) */}
      <FieldNotesSection
        config={homepageConfig.blogShowcaseConfig}
        posts={posts}
      />

      {/* 6. Reviews & Book Now (#F3EAE2 Warm Sunlit Stone) */}
      <ReviewsAndBookingSection
        config={homepageConfig}
        tripReviews={tripReviews}
        googleData={googleData}
        trips={trips}
        whatsappNumber={whatsappNumber}
      />

      {/* 7. Goodwill / Community Impact (#EADAD0 Soft Sunset Clay — tight flush join directly into DawnFooter) */}
      <GoodwillSection config={homepageConfig.goodwillConfig} />
    </div>
  );
}
