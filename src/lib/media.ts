export const REDESIGN_MEDIA = {
  mountainForeground: "/images/redesign/mountain-foreground.png",
  birds: "/images/redesign/birds.png",
  mist: "/images/redesign/mist.png",
  footerMountains: "/images/redesign/footer-mountains.png",
  tripKhumbu: "/images/redesign/trip-khumbu.jpg",
  tripAnnapurna: "/images/redesign/trip-annapurna.jpg",
  tripManaslu: "/images/redesign/trip-manaslu.jpg",
  aboutExpedition: "/images/redesign/about-expedition.jpg",
  blogGear: "/images/redesign/blog-gear.jpg",
} as const;

export const KNOWN_REDESIGN_MEDIA_PATHS = new Set<string>(
  Object.values(REDESIGN_MEDIA)
);

/**
 * Resolves a stored media URL safely for storefront rendering:
 * - Preserves runtime admin uploads (`/api/uploads/...`)
 * - Preserves redesign assets (`/images/redesign/...`)
 * - Preserves external `https://` / `http://` URLs
 * - Falls back cleanly if a DB row holds an empty string or missing legacy `/images/...` path
 */
export function resolveMediaUrl(
  src: string | null | undefined,
  fallback: string = REDESIGN_MEDIA.tripKhumbu
): string {
  const trimmed = typeof src === "string" ? src.trim() : "";
  if (!trimmed) return fallback;

  if (trimmed.startsWith("/api/uploads/")) {
    return trimmed;
  }

  if (trimmed.startsWith("/images/redesign/")) {
    return KNOWN_REDESIGN_MEDIA_PATHS.has(trimmed) ? trimmed : fallback;
  }

  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }

  return fallback;
}

/**
 * Returns true only if `brandLogoUrl` points to a real uploaded asset or external HTTPS URL,
 * preventing broken <img> requests for missing legacy `/images/nepal-society-treks-logo.png` defaults.
 */
export function isValidUploadedBrandLogo(
  src: string | null | undefined
): src is string {
  if (typeof src !== "string") return false;
  const trimmed = src.trim();
  if (!trimmed) return false;
  return (
    trimmed.startsWith("/api/uploads/") ||
    trimmed.startsWith("/images/redesign/") ||
    trimmed.startsWith("https://")
  );
}
