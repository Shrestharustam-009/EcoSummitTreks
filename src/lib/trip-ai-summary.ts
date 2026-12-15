import { formatSeasonRange } from "@/lib/weather-locations";

export interface TripSummaryInput {
  name: string;
  days: number;
  area: string;
  country?: string;
  maxAltitude: number;
  difficulty: string;
  start?: string;
  end?: string;
  groupMax?: number;
  seasonMonths?: number[];
  tagline?: string;
  overview?: string;
  highlights?: string[];
  accommodationSummary?: string | null;
  mealsSummary?: string | null;
  aiSummary?: string | null;
}

function cleanSentence(text: string): string {
  const trimmed = text.replace(/\s+/g, " ").trim();
  if (!trimmed) return "";
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

function firstOverviewSentence(overview?: string): string {
  if (!overview) return "";
  const plain = overview
    .replace(/^#{1,6}\s+.*$/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/^[-•]\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!plain) return "";
  const match = plain.match(/^[^.!?]+[.!?]/);
  const candidate = match ? match[0].trim() : plain.slice(0, 200).trim();
  return cleanSentence(candidate);
}

/**
 * Synthesizes a concise, accurate executive summary from live trip package fields.
 * Used as a smart fallback when an admin hasn't saved a custom AI Summary yet,
 * and as a 1-click draft generator inside the Admin Trip Editor.
 */
export function buildAutoTripAiSummary(trip: TripSummaryInput): string {
  const name = trip.name.trim() || "This Himalayan expedition";
  const daysLabel = `${trip.days}-day`;
  const area = trip.area.trim() || "the Himalaya";
  const altitudeText =
    trip.maxAltitude > 0
      ? `reaching a maximum elevation of ${trip.maxAltitude.toLocaleString("en-US")} m`
      : "following a scenic Himalayan route";
  const difficulty = trip.difficulty.trim() || "Moderate";
  const seasons = formatSeasonRange(trip.seasonMonths ?? [3, 4, 5, 10, 11]);
  const start = trip.start?.trim();
  const end = trip.end?.trim();
  const routeSpan =
    start && end
      ? start.toLowerCase() === end.toLowerCase()
        ? `starting and concluding in ${start}`
        : `running from ${start} to ${end}`
      : "";

  const lead = `The **${name}** is a **${daysLabel}** ${difficulty.toLowerCase()}-grade journey across **${area}**, ${altitudeText}${routeSpan ? `, ${routeSpan}` : ""}.`;

  const secondSentence =
    firstOverviewSentence(trip.overview) ||
    (trip.tagline?.trim() ? cleanSentence(trip.tagline) : "");

  const bullets: string[] = [];

  if (trip.highlights && trip.highlights.length > 0) {
    const topTwo = trip.highlights
      .slice(0, 2)
      .map((h) => h.replace(/\s+/g, " ").trim().replace(/\.$/, ""))
      .filter(Boolean);
    if (topTwo.length > 0) {
      bullets.push(`- **Signature Experience:** ${topTwo.join("; ")}.`);
    }
  }

  const groupText =
    trip.groupMax && trip.groupMax > 0
      ? `small groups up to ${trip.groupMax} travellers`
      : "guided small-group or private departures";
  bullets.push(
    `- **Ideal Timing & Pacing:** Best travelled during **${seasons}**, structured for ${groupText} with dedicated acclimatization support.`
  );

  const stay = trip.accommodationSummary?.trim() || "handpicked mountain lodges & hotels";
  const meals =
    trip.mealsSummary?.trim() ||
    (trip.days > 1 ? "daily trail meals" : "itinerary meals");
  bullets.push(`- **On-Trail Comfort:** Includes ${stay.toLowerCase()} and ${meals.toLowerCase()}.`);

  const introParagraph = secondSentence ? `${lead} ${secondSentence}` : lead;
  return `${introParagraph}\n\n${bullets.join("\n")}`;
}

export function resolveTripAiSummary(trip: TripSummaryInput): {
  text: string;
  isCustom: boolean;
} {
  const custom = trip.aiSummary?.trim();
  if (custom) {
    return { text: custom, isCustom: true };
  }
  return { text: buildAutoTripAiSummary(trip), isCustom: false };
}
