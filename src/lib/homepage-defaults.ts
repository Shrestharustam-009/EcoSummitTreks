import type {
  BlogShowcaseConfigDTO,
  CategoryShowcaseConfigDTO,
  FooterColumnDTO,
  FooterConfigDTO,
  GoodwillConfigDTO,
  GoodwillImageDTO,
  GoogleReviewItemDTO,
  HeaderAnimationStyle,
  HeaderNavAnimationStyle,
  HeaderNavItemDTO,
  HeroMediaType,
  HomepageAboutStatDTO,
  HomepageConfigDTO,
  HomepageReviewItemDTO,
  LuxuryTripsConfigDTO,
  ReviewsShowcaseConfigDTO,
  WhyTravelConfigDTO,
} from "@/lib/types";
import { REDESIGN_MEDIA } from "@/lib/media";

export const DEFAULT_ABOUT_STATS: HomepageAboutStatDTO[] = [
  { value: "15+", label: "Years Experience" },
  { value: "1,200+", label: "Happy Trekkers" },
  { value: "98%", label: "Success Rate" },
];

export const DEFAULT_ADMIN_REVIEWS: HomepageReviewItemDTO[] = [
  {
    id: "adm-rev-1",
    authorName: "Claire Moreau",
    authorOrigin: "Lyon, France",
    tripName: "Manaslu Circuit Trek",
    rating: 5,
    title: "Thoughtful pacing across Larkya La",
    comment:
      "Our guide Pemba adjusted acclimatization mornings whenever someone needed extra rest, and every teahouse along the Budhi Gandaki felt welcoming and well organized.",
    dateLabel: "Oct 2026",
    verified: true,
    visible: true,
  },
  {
    id: "adm-rev-2",
    authorName: "Daniel Weber",
    authorOrigin: "Zurich, Switzerland",
    tripName: "Everest Base Camp & Gokyo Lakes",
    rating: 5,
    title: "Calm mountain leadership from day one",
    comment:
      "Clear communication before Lukla, daily pulse-oximeter checks, and deeply knowledgeable local Sherpa leaders made the Cho La crossing unforgettable.",
    dateLabel: "Sep 2026",
    verified: true,
    visible: true,
  },
  {
    id: "adm-rev-3",
    authorName: "Sophie Laurent",
    authorOrigin: "Annecy, France",
    tripName: "Annapurna Sanctuary Trek",
    rating: 5,
    title: "Zero hidden fees, genuine hospitality",
    comment:
      "Waking up inside the Annapurna Sanctuary surrounded by alpine peaks exceeded every expectation. Logistics, permits, and transfers ran seamlessly.",
    dateLabel: "May 2026",
    verified: true,
    visible: true,
  },
  {
    id: "adm-rev-4",
    authorName: "Thomas Lindholm",
    authorOrigin: "Oslo, Norway",
    tripName: "Langtang Valley Trek",
    rating: 5,
    title: "Quiet valleys & Kyanjin Ri sunrise",
    comment:
      "Just a few hours from Kathmandu yet completely immersed in Tamang village culture and high glacial peaks. Cannot recommend this small team enough.",
    dateLabel: "Apr 2026",
    verified: true,
    visible: true,
  },
];

export const DEFAULT_GOOGLE_REVIEWS: GoogleReviewItemDTO[] = [
  {
    id: "goog-rev-1",
    authorName: "Julien Mercier",
    authorPhotoUrl: null,
    rating: 5,
    comment:
      "Trekking Manaslu with Nepal Society Treks was brilliantly organized from Kathmandu airport pickup to our farewell dinner. Warm, experienced mountain guides.",
    relativeTime: "3 weeks ago",
  },
  {
    id: "goog-rev-2",
    authorName: "Hannah Bennett",
    authorPhotoUrl: null,
    rating: 5,
    comment:
      "Responsive team, transparent pricing, and a wonderfully paced Everest Base Camp itinerary. Felt safe and supported at every altitude.",
    relativeTime: "1 month ago",
  },
  {
    id: "goog-rev-3",
    authorName: "Marc Delacroix",
    authorPhotoUrl: null,
    rating: 5,
    comment:
      "Best local outfitter we have traveled with in Nepal. They handled flight changes cleanly and connected us with incredible teahouse hosts.",
    relativeTime: "2 months ago",
  },
  {
    id: "goog-rev-4",
    authorName: "Priya Sharma",
    authorPhotoUrl: null,
    rating: 5,
    comment:
      "Booked a custom Mardi Himal & Poon Hill route for four friends — unforgettable sunrise panoramas and super attentive porter & guide care.",
    relativeTime: "3 months ago",
  },
];

export const DEFAULT_HEADER_NAV_ITEMS: HeaderNavItemDTO[] = [
  {
    id: "regions",
    label: "Trekking Regions",
    href: "/destinations",
    kind: "regions",
    slot: "main",
    visible: true,
  },
  {
    id: "activities",
    label: "Activities",
    href: "/destinations",
    kind: "activities",
    slot: "main",
    visible: true,
  },
  {
    id: "destinations",
    label: "All Destinations",
    href: "/destinations",
    kind: "link",
    slot: "main",
    visible: true,
  },
  {
    id: "blog",
    label: "Blog",
    href: "/blog",
    kind: "link",
    slot: "main",
    visible: true,
  },
  {
    id: "company",
    label: "Company",
    href: "/about",
    kind: "company",
    slot: "main",
    visible: true,
  },
  {
    id: "travel-info",
    label: "Travel Info",
    href: "/travel-info/altitude-sickness",
    kind: "travel-info",
    slot: "main",
    visible: true,
  },
  {
    id: "contact",
    label: "Contact",
    href: "/contact",
    kind: "link",
    slot: "main",
    visible: true,
  },
  {
    id: "route-directory",
    label: "Route Directory",
    href: "/treks",
    kind: "link",
    slot: "utility",
    visible: true,
  },
  {
    id: "account",
    label: "Account",
    href: "/account",
    kind: "link",
    slot: "utility",
    visible: true,
  },
];

export const DEFAULT_HOMEPAGE_CONFIG: HomepageConfigDTO = {
  id: "default",
  brandLogoUrl: "/images/nepal-society-treks-logo.png",
  brandShortName: "Nepal Society Treks",
  primaryColor: "#0f4c81",
  accentColor: "#2563eb",
  headerCtaLabel: "Plan Your Trip",
  headerCtaHref: "/contact",
  showTopBar: false,
  topBarText: "Confirmed Booked Group Departures Open for 2026 & 2027",
  topBarLinkLabel: "Know More",
  topBarLinkHref: "/destinations",
  showFloatingWhatsapp: true,
  headerShowPrayerFlags: false,
  headerShowTrekAnimation: false,
  headerAnimationStyle: "ridge-trail",
  headerTrailTitle: "HIMALAYAN & ALPINE EXPEDITIONS",
  headerTrailStartLabel: "BASE 2,860M",
  headerTrailPeakLabel: "PASS 5,545M",
  headerNavAnimation: "underline-glide",
  headerNavItems: DEFAULT_HEADER_NAV_ITEMS,
  headerTransparentOnHero: true,
  heroMediaType: "image",
  heroBackgroundImage: "/images/hero-everest-sunrise.jpg",
  heroBackgroundVideo: null,
  heroBackgroundAlt:
    "Golden alpenglow sunrise illuminating Mount Everest above drifting Himalayan clouds",
  heroOverlayOpacity: 10,
  heroMinHeightPx: 640,
  heroCloudAnimation: true,
  heroShowHeadline: false,
  heroEyebrow: "CURATED HIMALAYAN & ALPINE TREKS",
  heroHeadline: "Walk Above the Clouds",
  heroSubtitle:
    "Handcrafted small-group treks led by certified mountain guides.",
  heroShowSearchBar: true,
  heroSearchPlaceholder: "Search Trip",
  heroDurationLabel: "Trip Duration",
  heroPriceLabel: "Price Range",
  heroSearchButtonLabel: "SEARCH",
  mostSellingEnabled: true,
  mostSellingEyebrow: "TRAVELER FAVORITES",
  mostSellingTitle: "Most Selling Trips",
  mostSellingSubtitle:
    "Our highest-rated, most-booked trekking routes — crafted for unforgettable mountain journeys.",
  mostSellingCtaLabel: "Explore All Trips",
  mostSellingCtaHref: "/destinations",
  mostSellingMaxItems: 4,
  mostSellingShowFilters: true,
  mostSellingTripIds: [],
  aboutEnabled: true,
  aboutEyebrow: "WELCOME TO NEPAL SOCIETY TREKS",
  aboutTitle: "Authentic Mountain Journeys Crafted by Local Guides",
  aboutLead:
    "Welcome to Nepal Society Treks — where alpine expertise meets thoughtful, responsible adventure across Nepal, Tibet, and Bhutan.",
  aboutBody:
    "Founded by passionate mountain leaders, we design small-group and tailor-made treks with generous acclimatization schedules, transparent pricing, and genuine cultural connection along every trail.",
  aboutMainImage: "/images/about-himalayan-trail.jpg",
  aboutSecondaryImage: "/images/home-camp.jpg",
  aboutBadgeValue: "15+",
  aboutBadgeLabel: "Years in the Himalaya",
  aboutHighlights: [
    "Certified Local Mountain Guides",
    "Small-Group & Private Departures",
    "Transparent All-Inclusive Pricing",
    "24/7 Altitude Safety & Support",
  ],
  aboutStats: DEFAULT_ABOUT_STATS,
  aboutCtaLabel: "Discover Our Story",
  aboutCtaHref: "/about",
  aboutSecondaryCtaLabel: "Talk to an Expert",
  aboutSecondaryCtaHref: "/contact",
  regionsEnabled: true,
  regionsEyebrow: "EXPLORE BY REGION",
  regionsTitle: "Trekking Regions",
  regionsSubtitle:
    "Discover iconic Himalayan valleys, high-altitude passes, and remote mountain trails across our core trekking regions.",
  regionsCtaLabel: "Explore All Regions",
  regionsCtaHref: "/destinations",
  regionsAutoPlay: false,
  regionsSelectedIds: [],
  reviewsEnabled: true,
  reviewsEyebrow: "TRAVELER FEEDBACK",
  reviewsTitle: "What Our Trekkers Say",
  reviewsSubtitle:
    "Honest stories from travelers who walked the trails with our guides, alongside verified feedback on Google.",
  reviewsAdminTitle: "Traveler Reviews",
  reviewsAdminSubtitle: "Direct feedback shared by our trekking guests",
  reviewsAdminItems: DEFAULT_ADMIN_REVIEWS,
  googleReviewsEnabled: true,
  googleReviewsTitle: "Google Reviews",
  googleReviewsBusinessName: "Nepal Society Treks",
  googleReviewsPlaceId: null,
  googleReviewsUrl: "https://www.google.com/maps",
  googleReviewsRating: 4.9,
  googleReviewsTotalCount: 128,
  googleReviewsItems: DEFAULT_GOOGLE_REVIEWS,
  categoryShowcaseConfig: {
    enabled: true,
    eyebrow: "02 / CURATED EXPEDITIONS",
    title: "Explore by Category",
    subtitle:
      "Navigate our signature alpine routes, high-altitude circuits, and private cultural traverses across Nepal, Tibet, and Bhutan.",
    selectedCategorySlugs: [],
    tripsByCategory: {},
  },
  whyTravelConfig: {
    enabled: true,
    eyebrow: "03 / WHY TRAVEL WITH US",
    title: "Crafted by Certified Mountain Leaders",
    subtitle:
      "We design high-altitude expeditions rooted in safety, local Sherpa leadership, and authentic mountain exploration.",
    body: "Every trail is mapped with acclimatization first, fair porter welfare, and direct Kathmandu operations — ensuring an unhurried journey into the highest peaks.",
    highlights: [
      "Certified Local Sherpa Leadership",
      "Acclimatization-First Itineraries",
      "24/7 High-Altitude Safety & Logistics",
      "Transparent Direct Kathmandu Pricing",
    ],
    image: REDESIGN_MEDIA.aboutExpedition,
    ctaLabel: "Read Our Philosophy",
    ctaHref: "/about",
  },
  luxuryTripsConfig: {
    enabled: true,
    eyebrow: "04 / SIGNATURE LUXURY",
    title: "Luxury Trips",
    subtitle:
      "Private helicopter traverses, architectural mountain lodges, and bespoke concierge-led Himalayan expeditions.",
    categorySlug: "",
    tripIds: [],
    ctaLabel: "Explore All Journeys",
    ctaHref: "/destinations",
  },
  blogShowcaseConfig: {
    enabled: true,
    eyebrow: "06 / FIELD NOTES",
    title: "From the Field Journal",
    subtitle:
      "Elevation profiles, gear dossiers, acclimatization science, and seasonal weather dispatches from our lead sirdars.",
    selectedPostIds: [],
    ctaLabel: "View All Field Notes",
    ctaHref: "/blog",
  },
  reviewsShowcaseConfig: {
    selectedTripReviewIds: [],
    selectedGoogleReviewIds: [],
    bookNowEyebrow: "DIRECT BOOKING",
    bookNowTitle: "Plan a Private or Small-Group Crossing",
    bookNowSubtitle:
      "Speak directly with our Kathmandu route architects for custom dates, helicopter extensions, and private Sherpa teams.",
    bookNowCtaLabel: "Plan Your Trip",
  },
  goodwillConfig: {
    enabled: true,
    eyebrow: "08 / MOUNTAIN GOODWILL",
    title: "Leaving Every Valley Stronger",
    lead: "Responsible Himalayan travel starts with fair porter welfare, solar-warmed rural lodges, and direct community reinvestment.",
    body: "A dedicated share of every departure supports high-altitude porter cold-weather gear grants, trail conservation initiatives, and village education funds across Solukhumbu, Gorkha, and Mustang.",
    highlights: [
      "20 kg Strict Porter Load Charter & Full Medical Insurance",
      "Zero Single-Use Plastic Hydration Along High Trails",
      "Annual Winter Gear & Trail Stewardship Grants",
    ],
    images: [
      {
        url: REDESIGN_MEDIA.aboutExpedition,
        caption: "Roped alpine team ascending above Khumbu icefall terrain",
      },
      {
        url: REDESIGN_MEDIA.tripKhumbu,
        caption: "Dawn light across Everest & Nuptse glacier sanctuaries",
      },
    ],
    ctaLabel: "Our Stewardship Charter",
    ctaHref: "/company/responsible-travel",
  },
  footerConfig: {
    ctaTitle: "Ready for the High Passes?",
    ctaSubtitle:
      "Consult directly with our Kathmandu mountain desk to design your custom itinerary or reserve an upcoming small-group departure.",
    ctaLabel: "Start Planning",
    ctaHref: "/contact",
    brandSummary:
      "Kathmandu-based alpine outfitters crafting high-altitude expeditions, teahouse treks, and bespoke mountain journeys across Nepal, Tibet, and Bhutan.",
    coordinatesText: "27.7172° N, 85.3240° E · THAMEL, KATHMANDU · 1,400M",
    copyrightText: "",
    showNewsletter: true,
    backgroundImage: REDESIGN_MEDIA.footerMountains,
    columns: [
      {
        title: "Expeditions",
        links: [
          { label: "All Destinations", href: "/destinations" },
          { label: "Trekking Routes", href: "/treks" },
          { label: "Field Notes", href: "/blog" },
          { label: "Archive", href: "/archive" },
        ],
      },
      {
        title: "Company",
        links: [
          { label: "About Us", href: "/about" },
          { label: "Booking Process", href: "/process" },
          { label: "Legal Documents", href: "/company/legal-documents" },
          { label: "Responsible Travel", href: "/company/responsible-travel" },
        ],
      },
      {
        title: "Travel Info",
        links: [
          { label: "Altitude Safety", href: "/travel-info/altitude-sickness" },
          { label: "Contact Desk", href: "/contact" },
          { label: "Traveler Portal", href: "/account" },
        ],
      },
    ],
  },
};

export const DEFAULT_CATEGORY_SHOWCASE_CONFIG: CategoryShowcaseConfigDTO =
  DEFAULT_HOMEPAGE_CONFIG.categoryShowcaseConfig;
export const DEFAULT_WHY_TRAVEL_CONFIG: WhyTravelConfigDTO =
  DEFAULT_HOMEPAGE_CONFIG.whyTravelConfig;
export const DEFAULT_LUXURY_TRIPS_CONFIG: LuxuryTripsConfigDTO =
  DEFAULT_HOMEPAGE_CONFIG.luxuryTripsConfig;
export const DEFAULT_BLOG_SHOWCASE_CONFIG: BlogShowcaseConfigDTO =
  DEFAULT_HOMEPAGE_CONFIG.blogShowcaseConfig;
export const DEFAULT_REVIEWS_SHOWCASE_CONFIG: ReviewsShowcaseConfigDTO =
  DEFAULT_HOMEPAGE_CONFIG.reviewsShowcaseConfig;
export const DEFAULT_GOODWILL_CONFIG: GoodwillConfigDTO =
  DEFAULT_HOMEPAGE_CONFIG.goodwillConfig;
export const DEFAULT_FOOTER_CONFIG: FooterConfigDTO =
  DEFAULT_HOMEPAGE_CONFIG.footerConfig;

export function parseAboutStats(raw: unknown): HomepageAboutStatDTO[] {
  if (!Array.isArray(raw)) return DEFAULT_ABOUT_STATS;
  const out: HomepageAboutStatDTO[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const value = typeof obj.value === "string" ? obj.value.trim() : "";
    const label = typeof obj.label === "string" ? obj.label.trim() : "";
    if (value && label) {
      out.push({ value, label });
    }
  }
  return out.length > 0 ? out : DEFAULT_ABOUT_STATS;
}

const VALID_HEADER_ANIMATIONS = new Set<HeaderAnimationStyle>([
  "ridge-trail",
  "elevation-pulse",
  "compass-ticker",
]);

export function parseHeaderAnimationStyle(raw: unknown): HeaderAnimationStyle {
  if (
    typeof raw === "string" &&
    VALID_HEADER_ANIMATIONS.has(raw as HeaderAnimationStyle)
  ) {
    return raw as HeaderAnimationStyle;
  }
  return "ridge-trail";
}

const VALID_NAV_ANIMATIONS = new Set<HeaderNavAnimationStyle>([
  "underline-glide",
  "magnetic-pill",
  "alpine-lift",
]);

export function parseHeaderNavAnimationStyle(
  raw: unknown
): HeaderNavAnimationStyle {
  if (
    typeof raw === "string" &&
    VALID_NAV_ANIMATIONS.has(raw as HeaderNavAnimationStyle)
  ) {
    return raw as HeaderNavAnimationStyle;
  }
  return "underline-glide";
}

const VALID_KINDS = new Set<HeaderNavItemDTO["kind"]>([
  "link",
  "regions",
  "activities",
  "company",
  "travel-info",
]);
const VALID_SLOTS = new Set<HeaderNavItemDTO["slot"]>(["main", "utility"]);

export function parseHeaderNavItems(raw: unknown): HeaderNavItemDTO[] {
  if (!Array.isArray(raw) || raw.length === 0) return DEFAULT_HEADER_NAV_ITEMS;
  const out: HeaderNavItemDTO[] = [];
  const seenIds = new Set<string>();
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const rawId =
      typeof obj.id === "string" && obj.id.trim()
        ? obj.id.trim()
        : `nav-${i + 1}`;
    const rawLabel = typeof obj.label === "string" ? obj.label.trim() : "";
    const rawHref =
      typeof obj.href === "string" && obj.href.trim()
        ? obj.href.trim()
        : "/destinations";
    // Strip legacy Expeditions route and migrate Journal -> Blog
    if (
      rawId === "expeditions" ||
      rawHref.toLowerCase() === "/expeditions"
    ) {
      continue;
    }
    const isLegacyJournal = rawHref.toLowerCase() === "/journal";
    const id = isLegacyJournal && rawId === "journal" ? "blog" : rawId;
    const href = isLegacyJournal ? "/blog" : rawHref;
    const label =
      isLegacyJournal && rawLabel.toLowerCase() === "journal"
        ? "Blog"
        : rawLabel;
    if (!label || seenIds.has(id)) continue;
    seenIds.add(id);
    let kind = VALID_KINDS.has(obj.kind as HeaderNavItemDTO["kind"])
      ? (obj.kind as HeaderNavItemDTO["kind"])
      : "link";
    if (
      id === "company" ||
      (href.toLowerCase() === "/about" && label.toLowerCase() === "company")
    ) {
      kind = "company";
    } else if (
      id === "travel-info" ||
      href.toLowerCase().startsWith("/travel-info")
    ) {
      kind = "travel-info";
    }
    const slot = VALID_SLOTS.has(obj.slot as HeaderNavItemDTO["slot"])
      ? (obj.slot as HeaderNavItemDTO["slot"])
      : "main";
    const visible = typeof obj.visible === "boolean" ? obj.visible : true;
    out.push({ id, label, href, kind, slot, visible });
  }
  if (out.length === 0) return DEFAULT_HEADER_NAV_ITEMS;

  // Auto-insert Travel Info on saved configs that predate it
  if (!seenIds.has("travel-info") && !out.some((x) => x.kind === "travel-info")) {
    const travelInfoItem: HeaderNavItemDTO = {
      id: "travel-info",
      label: "Travel Info",
      href: "/travel-info/altitude-sickness",
      kind: "travel-info",
      slot: "main",
      visible: true,
    };
    const companyIdx = out.findIndex((x) => x.kind === "company" || x.id === "company");
    const contactIdx = out.findIndex((x) => x.id === "contact");
    if (companyIdx >= 0) {
      out.splice(companyIdx + 1, 0, travelInfoItem);
    } else if (contactIdx >= 0) {
      out.splice(contactIdx, 0, travelInfoItem);
    } else {
      const lastMainIdx = out.reduce(
        (acc, item, idx) => (item.slot === "main" ? idx : acc),
        -1
      );
      out.splice(lastMainIdx >= 0 ? lastMainIdx + 1 : out.length, 0, travelInfoItem);
    }
  }

  return out;
}

export function parseHeroMediaType(raw: unknown): HeroMediaType {
  return raw === "video" ? "video" : "image";
}

export function parseAdminReviews(raw: unknown): HomepageReviewItemDTO[] {
  if (!Array.isArray(raw) || raw.length === 0) return DEFAULT_ADMIN_REVIEWS;
  const out: HomepageReviewItemDTO[] = [];
  const seenIds = new Set<string>();
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const id =
      typeof obj.id === "string" && obj.id.trim()
        ? obj.id.trim()
        : `adm-rev-${i + 1}`;
    const authorName =
      typeof obj.authorName === "string" ? obj.authorName.trim() : "";
    const comment = typeof obj.comment === "string" ? obj.comment.trim() : "";
    if (!authorName || !comment || seenIds.has(id)) continue;
    seenIds.add(id);
    const rawRating = Number(obj.rating ?? 5);
    const rating = Number.isFinite(rawRating)
      ? Math.min(5, Math.max(1, Math.round(rawRating)))
      : 5;
    out.push({
      id,
      authorName,
      authorOrigin:
        typeof obj.authorOrigin === "string" ? obj.authorOrigin.trim() : "",
      tripName: typeof obj.tripName === "string" ? obj.tripName.trim() : "",
      rating,
      title: typeof obj.title === "string" ? obj.title.trim() : "",
      comment,
      dateLabel: typeof obj.dateLabel === "string" ? obj.dateLabel.trim() : "",
      verified: typeof obj.verified === "boolean" ? obj.verified : true,
      visible: typeof obj.visible === "boolean" ? obj.visible : true,
    });
  }
  return out.length > 0 ? out : DEFAULT_ADMIN_REVIEWS;
}

export function parseGoogleReviews(raw: unknown): GoogleReviewItemDTO[] {
  if (!Array.isArray(raw) || raw.length === 0) return DEFAULT_GOOGLE_REVIEWS;
  const out: GoogleReviewItemDTO[] = [];
  const seenIds = new Set<string>();
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const id =
      typeof obj.id === "string" && obj.id.trim()
        ? obj.id.trim()
        : `goog-rev-${i + 1}`;
    const authorName =
      typeof obj.authorName === "string" ? obj.authorName.trim() : "";
    const comment = typeof obj.comment === "string" ? obj.comment.trim() : "";
    if (!authorName || !comment || seenIds.has(id)) continue;
    seenIds.add(id);
    const rawRating = Number(obj.rating ?? 5);
    const rating = Number.isFinite(rawRating)
      ? Math.min(5, Math.max(1, Math.round(rawRating)))
      : 5;
    out.push({
      id,
      authorName,
      authorPhotoUrl:
        typeof obj.authorPhotoUrl === "string" && obj.authorPhotoUrl.trim()
          ? obj.authorPhotoUrl.trim()
          : null,
      rating,
      comment,
      relativeTime:
        typeof obj.relativeTime === "string" && obj.relativeTime.trim()
          ? obj.relativeTime.trim()
          : "Recent",
    });
  }
  return out.length > 0 ? out : DEFAULT_GOOGLE_REVIEWS;
}

function asRecord(raw: unknown): Record<string, unknown> {
  return raw && typeof raw === "object" && !Array.isArray(raw)
    ? (raw as Record<string, unknown>)
    : {};
}

function parseStringArray(raw: unknown, max = 50): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (typeof item !== "string") continue;
    const trimmed = item.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    out.push(trimmed);
    if (out.length >= max) break;
  }
  return out;
}

export function parseCategoryShowcaseConfig(
  raw: unknown
): CategoryShowcaseConfigDTO {
  const obj = asRecord(raw);
  const d = DEFAULT_CATEGORY_SHOWCASE_CONFIG;
  const tripsByCategory: Record<string, string[]> = {};
  if (obj.tripsByCategory && typeof obj.tripsByCategory === "object" && !Array.isArray(obj.tripsByCategory)) {
    for (const [slug, list] of Object.entries(
      obj.tripsByCategory as Record<string, unknown>
    )) {
      const cleanSlug = slug.trim();
      if (!cleanSlug) continue;
      tripsByCategory[cleanSlug] = parseStringArray(list, 24);
    }
  }
  return {
    enabled: typeof obj.enabled === "boolean" ? obj.enabled : d.enabled,
    eyebrow:
      typeof obj.eyebrow === "string" && obj.eyebrow.trim()
        ? obj.eyebrow.trim()
        : d.eyebrow,
    title:
      typeof obj.title === "string" && obj.title.trim()
        ? obj.title.trim()
        : d.title,
    subtitle:
      typeof obj.subtitle === "string" ? obj.subtitle.trim() : d.subtitle,
    selectedCategorySlugs: Array.isArray(obj.selectedCategorySlugs)
      ? parseStringArray(obj.selectedCategorySlugs, 24)
      : d.selectedCategorySlugs,
    tripsByCategory,
  };
}

export function parseWhyTravelConfig(raw: unknown): WhyTravelConfigDTO {
  const obj = asRecord(raw);
  const d = DEFAULT_WHY_TRAVEL_CONFIG;
  const highlights = Array.isArray(obj.highlights)
    ? parseStringArray(obj.highlights, 12)
    : d.highlights;
  return {
    enabled: typeof obj.enabled === "boolean" ? obj.enabled : d.enabled,
    eyebrow:
      typeof obj.eyebrow === "string" && obj.eyebrow.trim()
        ? obj.eyebrow.trim()
        : d.eyebrow,
    title:
      typeof obj.title === "string" && obj.title.trim()
        ? obj.title.trim()
        : d.title,
    subtitle:
      typeof obj.subtitle === "string" ? obj.subtitle.trim() : d.subtitle,
    body: typeof obj.body === "string" ? obj.body.trim() : d.body,
    highlights: highlights.length > 0 ? highlights : d.highlights,
    image:
      typeof obj.image === "string" && obj.image.trim()
        ? obj.image.trim()
        : d.image,
    ctaLabel:
      typeof obj.ctaLabel === "string" ? obj.ctaLabel.trim() : d.ctaLabel,
    ctaHref:
      typeof obj.ctaHref === "string" && obj.ctaHref.trim()
        ? obj.ctaHref.trim()
        : d.ctaHref,
  };
}

export function parseLuxuryTripsConfig(raw: unknown): LuxuryTripsConfigDTO {
  const obj = asRecord(raw);
  const d = DEFAULT_LUXURY_TRIPS_CONFIG;
  return {
    enabled: typeof obj.enabled === "boolean" ? obj.enabled : d.enabled,
    eyebrow:
      typeof obj.eyebrow === "string" && obj.eyebrow.trim()
        ? obj.eyebrow.trim()
        : d.eyebrow,
    title:
      typeof obj.title === "string" && obj.title.trim()
        ? obj.title.trim()
        : d.title,
    subtitle:
      typeof obj.subtitle === "string" ? obj.subtitle.trim() : d.subtitle,
    categorySlug:
      typeof obj.categorySlug === "string"
        ? obj.categorySlug.trim()
        : d.categorySlug,
    tripIds: Array.isArray(obj.tripIds)
      ? parseStringArray(obj.tripIds, 16)
      : d.tripIds,
    ctaLabel:
      typeof obj.ctaLabel === "string" ? obj.ctaLabel.trim() : d.ctaLabel,
    ctaHref:
      typeof obj.ctaHref === "string" && obj.ctaHref.trim()
        ? obj.ctaHref.trim()
        : d.ctaHref,
  };
}

export function parseBlogShowcaseConfig(raw: unknown): BlogShowcaseConfigDTO {
  const obj = asRecord(raw);
  const d = DEFAULT_BLOG_SHOWCASE_CONFIG;
  return {
    enabled: typeof obj.enabled === "boolean" ? obj.enabled : d.enabled,
    eyebrow:
      typeof obj.eyebrow === "string" && obj.eyebrow.trim()
        ? obj.eyebrow.trim()
        : d.eyebrow,
    title:
      typeof obj.title === "string" && obj.title.trim()
        ? obj.title.trim()
        : d.title,
    subtitle:
      typeof obj.subtitle === "string" ? obj.subtitle.trim() : d.subtitle,
    selectedPostIds: Array.isArray(obj.selectedPostIds)
      ? parseStringArray(obj.selectedPostIds, 12)
      : d.selectedPostIds,
    ctaLabel:
      typeof obj.ctaLabel === "string" ? obj.ctaLabel.trim() : d.ctaLabel,
    ctaHref:
      typeof obj.ctaHref === "string" && obj.ctaHref.trim()
        ? obj.ctaHref.trim()
        : d.ctaHref,
  };
}

export function parseReviewsShowcaseConfig(
  raw: unknown
): ReviewsShowcaseConfigDTO {
  const obj = asRecord(raw);
  const d = DEFAULT_REVIEWS_SHOWCASE_CONFIG;
  return {
    selectedTripReviewIds: Array.isArray(obj.selectedTripReviewIds)
      ? parseStringArray(obj.selectedTripReviewIds, 24)
      : d.selectedTripReviewIds,
    selectedGoogleReviewIds: Array.isArray(obj.selectedGoogleReviewIds)
      ? parseStringArray(obj.selectedGoogleReviewIds, 24)
      : d.selectedGoogleReviewIds,
    bookNowEyebrow:
      typeof obj.bookNowEyebrow === "string" && obj.bookNowEyebrow.trim()
        ? obj.bookNowEyebrow.trim()
        : d.bookNowEyebrow,
    bookNowTitle:
      typeof obj.bookNowTitle === "string" && obj.bookNowTitle.trim()
        ? obj.bookNowTitle.trim()
        : d.bookNowTitle,
    bookNowSubtitle:
      typeof obj.bookNowSubtitle === "string"
        ? obj.bookNowSubtitle.trim()
        : d.bookNowSubtitle,
    bookNowCtaLabel:
      typeof obj.bookNowCtaLabel === "string" && obj.bookNowCtaLabel.trim()
        ? obj.bookNowCtaLabel.trim()
        : d.bookNowCtaLabel,
  };
}

export function parseGoodwillConfig(raw: unknown): GoodwillConfigDTO {
  const obj = asRecord(raw);
  const d = DEFAULT_GOODWILL_CONFIG;
  const highlights = Array.isArray(obj.highlights)
    ? parseStringArray(obj.highlights, 12)
    : d.highlights;

  let images: GoodwillImageDTO[] = d.images;
  if (Array.isArray(obj.images)) {
    const parsedImages: GoodwillImageDTO[] = [];
    for (const item of obj.images) {
      if (!item || typeof item !== "object") continue;
      const im = item as Record<string, unknown>;
      const url = typeof im.url === "string" ? im.url.trim() : "";
      if (!url) continue;
      const caption =
        typeof im.caption === "string" && im.caption.trim()
          ? im.caption.trim()
          : undefined;
      parsedImages.push({ url, ...(caption ? { caption } : {}) });
      if (parsedImages.length >= 16) break;
    }
    images = parsedImages;
  }

  return {
    enabled: typeof obj.enabled === "boolean" ? obj.enabled : d.enabled,
    eyebrow:
      typeof obj.eyebrow === "string" && obj.eyebrow.trim()
        ? obj.eyebrow.trim()
        : d.eyebrow,
    title:
      typeof obj.title === "string" && obj.title.trim()
        ? obj.title.trim()
        : d.title,
    lead: typeof obj.lead === "string" ? obj.lead.trim() : d.lead,
    body: typeof obj.body === "string" ? obj.body.trim() : d.body,
    highlights: highlights.length > 0 ? highlights : d.highlights,
    images,
    ctaLabel:
      typeof obj.ctaLabel === "string" ? obj.ctaLabel.trim() : d.ctaLabel,
    ctaHref:
      typeof obj.ctaHref === "string" && obj.ctaHref.trim()
        ? obj.ctaHref.trim()
        : d.ctaHref,
  };
}

export function parseFooterConfig(raw: unknown): FooterConfigDTO {
  const obj = asRecord(raw);
  const d = DEFAULT_FOOTER_CONFIG;

  let columns: FooterColumnDTO[] = d.columns;
  if (Array.isArray(obj.columns) && obj.columns.length > 0) {
    const parsedCols: FooterColumnDTO[] = [];
    for (const col of obj.columns) {
      if (!col || typeof col !== "object") continue;
      const c = col as Record<string, unknown>;
      const title = typeof c.title === "string" ? c.title.trim() : "";
      if (!title) continue;
      const links = Array.isArray(c.links)
        ? c.links
            .map((lnk) => {
              if (!lnk || typeof lnk !== "object") return null;
              const l = lnk as Record<string, unknown>;
              const label = typeof l.label === "string" ? l.label.trim() : "";
              const href = typeof l.href === "string" ? l.href.trim() : "";
              return label && href ? { label, href } : null;
            })
            .filter((x): x is { label: string; href: string } => Boolean(x))
        : [];
      parsedCols.push({ title, links });
      if (parsedCols.length >= 5) break;
    }
    if (parsedCols.length > 0) {
      columns = parsedCols;
    }
  }

  return {
    ctaTitle:
      typeof obj.ctaTitle === "string" && obj.ctaTitle.trim()
        ? obj.ctaTitle.trim()
        : d.ctaTitle,
    ctaSubtitle:
      typeof obj.ctaSubtitle === "string"
        ? obj.ctaSubtitle.trim()
        : d.ctaSubtitle,
    ctaLabel:
      typeof obj.ctaLabel === "string" && obj.ctaLabel.trim()
        ? obj.ctaLabel.trim()
        : d.ctaLabel,
    ctaHref:
      typeof obj.ctaHref === "string" && obj.ctaHref.trim()
        ? obj.ctaHref.trim()
        : d.ctaHref,
    brandSummary:
      typeof obj.brandSummary === "string" && obj.brandSummary.trim()
        ? obj.brandSummary.trim()
        : d.brandSummary,
    coordinatesText:
      typeof obj.coordinatesText === "string"
        ? obj.coordinatesText.trim()
        : d.coordinatesText,
    copyrightText:
      typeof obj.copyrightText === "string"
        ? obj.copyrightText.trim()
        : d.copyrightText,
    showNewsletter:
      typeof obj.showNewsletter === "boolean"
        ? obj.showNewsletter
        : d.showNewsletter,
    backgroundImage:
      typeof obj.backgroundImage === "string" && obj.backgroundImage.trim()
        ? obj.backgroundImage.trim()
        : d.backgroundImage,
    columns,
  };
}
