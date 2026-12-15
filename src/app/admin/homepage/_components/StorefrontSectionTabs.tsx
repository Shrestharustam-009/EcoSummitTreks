"use client";

import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  HeartHandshake,
  Layers,
  Loader2,
  MessageSquareQuote,
  PanelBottom,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { authFetch } from "@/lib/auth/client";
import { resolveMediaUrl, REDESIGN_MEDIA } from "@/lib/media";
import type {
  FooterColumnDTO,
  HomepageConfigDTO,
  TripCategoryDTO,
} from "@/lib/types";

export interface AdminHomepageTripRef {
  id: string;
  slug: string;
  name: string;
  area: string;
  country: string;
  categories?: string[];
  days: number;
  price: number;
  priceUsd: number | null;
  image: string;
  isPublished: boolean;
  isFeatured: boolean;
  badge: string | null;
}

export interface AdminHomepagePostOption {
  id: string;
  slug: string;
  title: string;
  category: string;
  image: string;
  isPublished: boolean;
  isFeatured: boolean;
  publishedAt: string;
  readingTimeMin: number;
}

export interface AdminHomepageTripReviewOption {
  id: string;
  tripId: string;
  tripName: string;
  tripSlug: string;
  authorName: string;
  authorCountry: string | null;
  rating: number;
  title: string | null;
  comment: string;
  verified: boolean;
  isPublished: boolean;
  createdAt: string;
}

const INPUT_CLS =
  "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#1c1917] placeholder:text-slate-400 focus:border-[#104b87] focus:outline-none focus:ring-2 focus:ring-[#104b87]/15";

const LABEL_CLS =
  "block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5";

function SectionToggle({
  label,
  hint,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 cursor-pointer hover:border-slate-300 transition-colors">
      <div>
        <div className="text-sm font-semibold text-[#1c1917]">{label}</div>
        <p className="mt-0.5 text-xs text-[#57534d]">{hint}</p>
      </div>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-5 w-5 rounded border-slate-300 text-[#0f4c81] focus:ring-[#0f4c81] cursor-pointer shrink-0"
      />
    </label>
  );
}

async function uploadAdminImage(
  file: File,
  folder: "why-travel" | "goodwill" | "footer"
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("folder", folder);

  try {
    const res = await authFetch("/api/admin/upload", {
      method: "POST",
      body: fd,
    });
    const json = (await res.json()) as {
      ok?: boolean;
      url?: string;
      error?: string;
    };
    if (!res.ok || !json.ok || !json.url) {
      return { ok: false, error: json.error || "Image upload failed." };
    }
    return { ok: true, url: json.url };
  } catch {
    return { ok: false, error: "Network error while uploading image." };
  }
}

/* ─────────────────────────────────────────────────────────────────────────── */
/* 1. CATEGORIES SHOWCASE TAB                                                  */
/* ─────────────────────────────────────────────────────────────────────────── */

export function CategoriesShowcaseTab({
  form,
  setForm,
  canWrite,
  categories,
  trips,
  onSave,
}: {
  form: HomepageConfigDTO;
  setForm: React.Dispatch<React.SetStateAction<HomepageConfigDTO>>;
  canWrite: boolean;
  categories: TripCategoryDTO[];
  trips: AdminHomepageTripRef[];
  onSave: (e?: React.FormEvent) => void;
}) {
  const cfg = form.categoryShowcaseConfig;
  const activeCategories = useMemo(
    () => categories.filter((c) => c.isActive),
    [categories]
  );
  const [focusedSlug, setFocusedSlug] = useState<string>(
    () =>
      cfg.selectedCategorySlugs[0] ||
      activeCategories[0]?.slug ||
      ""
  );
  const [tripSearch, setTripSearch] = useState("");

  const effectiveFocusedSlug =
    cfg.selectedCategorySlugs.includes(focusedSlug) ||
    activeCategories.some((c) => c.slug === focusedSlug)
      ? focusedSlug
      : cfg.selectedCategorySlugs[0] || activeCategories[0]?.slug || "";

  const tripById = useMemo(
    () => new Map(trips.map((t) => [t.id, t])),
    [trips]
  );

  function updateCfg(
    patch: Partial<HomepageConfigDTO["categoryShowcaseConfig"]>
  ) {
    setForm((prev) => ({
      ...prev,
      categoryShowcaseConfig: { ...prev.categoryShowcaseConfig, ...patch },
    }));
  }

  function toggleCategorySlug(slug: string) {
    const current = cfg.selectedCategorySlugs;
    const exists = current.includes(slug);
    const next = exists
      ? current.filter((s) => s !== slug)
      : [...current, slug];
    updateCfg({ selectedCategorySlugs: next });
    if (!exists) setFocusedSlug(slug);
  }

  const pickedIdsForCategory =
    (effectiveFocusedSlug && cfg.tripsByCategory[effectiveFocusedSlug]) || [];

  const availableTripsForFocused = useMemo(() => {
    const selectedSet = new Set(pickedIdsForCategory);
    const q = tripSearch.trim().toLowerCase();
    return trips.filter((t) => {
      if (!t.isPublished || selectedSet.has(t.id)) return false;
      if (!q) return true;
      return `${t.name} ${t.area} ${t.country} ${(t.categories ?? []).join(" ")}`
        .toLowerCase()
        .includes(q);
    });
  }, [trips, pickedIdsForCategory, tripSearch]);

  function updateCategoryTripList(slug: string, nextIds: string[]) {
    updateCfg({
      tripsByCategory: {
        ...cfg.tripsByCategory,
        [slug]: nextIds,
      },
    });
  }

  return (
    <form onSubmit={onSave} className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[#0f4c81]">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-heading text-xl font-bold text-[#1c1917]">
              Categories Showcase Section
            </h2>
            <p className="text-xs text-[#57534d]">
              Choose which category tabs appear on the homepage and optionally hand-pick which trips display inside each category.
            </p>
          </div>
        </div>

        <SectionToggle
          label="Enable Categories Showcase Section"
          hint="Show or hide the tabbed Explore by Category section below the Hero."
          checked={cfg.enabled}
          onChange={(v) => updateCfg({ enabled: v })}
          disabled={!canWrite}
        />

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className={LABEL_CLS}>Eyebrow</label>
            <input
              type="text"
              value={cfg.eyebrow}
              onChange={(e) => updateCfg({ eyebrow: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Section Title</label>
            <input
              type="text"
              value={cfg.title}
              onChange={(e) => updateCfg({ title: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            />
          </div>
          <div className="md:col-span-2">
            <label className={LABEL_CLS}>Subtitle</label>
            <textarea
              rows={2}
              value={cfg.subtitle}
              onChange={(e) => updateCfg({ subtitle: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            />
          </div>
        </div>

        {/* Category Tab Toggles */}
        <div className="space-y-3 border-t border-slate-100 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#1c1917]">
                Visible Category Tabs ({cfg.selectedCategorySlugs.length} selected; leave empty to show all active categories)
              </h3>
              <p className="text-xs text-[#57534d]">
                Click checkboxes to toggle tabs. Click a category pill below to curate its trips.
              </p>
            </div>
            {canWrite && cfg.selectedCategorySlugs.length > 0 && (
              <button
                type="button"
                onClick={() => updateCfg({ selectedCategorySlugs: [] })}
                className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
              >
                Clear selection (auto-show all)
              </button>
            )}
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {activeCategories.map((cat) => {
              const checked = cfg.selectedCategorySlugs.includes(cat.slug);
              const customCount = (cfg.tripsByCategory[cat.slug] ?? []).length;
              return (
                <div
                  key={cat.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border p-3 transition-colors ${
                    effectiveFocusedSlug === cat.slug
                      ? "border-[#0f4c81] bg-[#0f4c81]/5"
                      : "border-slate-200 bg-slate-50/70"
                  }`}
                >
                  <label className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={!canWrite}
                      onChange={() => toggleCategorySlug(cat.slug)}
                      className="h-4 w-4 rounded border-slate-300 text-[#0f4c81]"
                    />
                    <span className="truncate text-sm font-semibold text-[#1c1917]">
                      {cat.name}
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setFocusedSlug(cat.slug)}
                    className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0f4c81] hover:bg-slate-50 cursor-pointer"
                  >
                    {customCount > 0 ? `${customCount} picked` : "Pick trips"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Per-Category Trip Picker */}
        {effectiveFocusedSlug && (
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-[#1c1917]">
                  Curated Trips for Category:{" "}
                  <span className="text-[#0f4c81]">
                    {activeCategories.find((c) => c.slug === effectiveFocusedSlug)?.name ||
                      effectiveFocusedSlug}
                  </span>
                </h4>
                <p className="text-xs text-[#57534d]">
                  Leave empty to automatically display published trips tagged with this category.
                </p>
              </div>
              {canWrite && pickedIdsForCategory.length > 0 && (
                <button
                  type="button"
                  onClick={() => updateCategoryTripList(effectiveFocusedSlug, [])}
                  className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                >
                  Reset to auto
                </button>
              )}
            </div>

            {pickedIdsForCategory.length > 0 && (
              <div className="space-y-2">
                {pickedIdsForCategory.map((id, idx) => {
                  const t = tripById.get(id);
                  if (!t) return null;
                  return (
                    <div
                      key={id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-2.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-xs font-mono text-slate-400 w-5 text-center">
                          {idx + 1}
                        </span>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={resolveMediaUrl(t.image, REDESIGN_MEDIA.tripKhumbu)}
                          alt={t.name}
                          className="h-10 w-14 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-[#1c1917]">
                            {t.name}
                          </div>
                          <div className="text-xs text-[#57534d]">
                            {t.days} days · {t.area}
                          </div>
                        </div>
                      </div>
                      {canWrite && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => {
                              const next = [...pickedIdsForCategory];
                              const [item] = next.splice(idx, 1);
                              next.splice(idx - 1, 0, item);
                              updateCategoryTripList(effectiveFocusedSlug, next);
                            }}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === pickedIdsForCategory.length - 1}
                            onClick={() => {
                              const next = [...pickedIdsForCategory];
                              const [item] = next.splice(idx, 1);
                              next.splice(idx + 1, 0, item);
                              updateCategoryTripList(effectiveFocusedSlug, next);
                            }}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateCategoryTripList(
                                effectiveFocusedSlug,
                                pickedIdsForCategory.filter((x) => x !== id)
                              )
                            }
                            className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {canWrite && (
              <div className="space-y-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={tripSearch}
                    onChange={(e) => setTripSearch(e.target.value)}
                    placeholder="Search published trips to add to this category..."
                    className={`${INPUT_CLS} pl-9`}
                  />
                </div>
                <div className="max-h-56 overflow-y-auto grid gap-2 sm:grid-cols-2">
                  {availableTripsForFocused.slice(0, 12).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() =>
                        updateCategoryTripList(effectiveFocusedSlug, [
                          ...pickedIdsForCategory,
                          t.id,
                        ])
                      }
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-2.5 text-left hover:border-[#0f4c81] cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-[#1c1917]">
                          {t.name}
                        </div>
                        <div className="truncate text-[11px] text-[#57534d]">
                          {t.days} days · {t.area}
                        </div>
                      </div>
                      <Plus className="h-4 w-4 text-[#0f4c81] shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </form>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/* 2. WHY TRAVEL WITH US TAB                                                   */
/* ─────────────────────────────────────────────────────────────────────────── */

export function WhyTravelTab({
  form,
  setForm,
  canWrite,
  onStatus,
  onSave,
}: {
  form: HomepageConfigDTO;
  setForm: React.Dispatch<React.SetStateAction<HomepageConfigDTO>>;
  canWrite: boolean;
  onStatus: (msg: { type: "ok" | "err"; text: string }) => void;
  onSave: (e?: React.FormEvent) => void;
}) {
  const cfg = form.whyTravelConfig;
  const [uploading, setUploading] = useState(false);

  function updateCfg(patch: Partial<HomepageConfigDTO["whyTravelConfig"]>) {
    setForm((prev) => ({
      ...prev,
      whyTravelConfig: { ...prev.whyTravelConfig, ...patch },
    }));
  }

  async function handleFile(file: File | undefined) {
    if (!file || !canWrite) return;
    setUploading(true);
    const res = await uploadAdminImage(file, "why-travel");
    setUploading(false);
    if (!res.ok) {
      onStatus({ type: "err", text: res.error });
      return;
    }
    updateCfg({ image: res.url });
    onStatus({
      type: "ok",
      text: "Image uploaded for Why Travel With Us. Click Save Homepage to publish.",
    });
  }

  return (
    <form onSubmit={onSave} className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[#0f4c81]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-heading text-xl font-bold text-[#1c1917]">
              Why Travel With Us Section
            </h2>
            <p className="text-xs text-[#57534d]">
              Edit the editorial narrative, numbered pillars, right-side photograph, and CTA button.
            </p>
          </div>
        </div>

        <SectionToggle
          label="Enable Why Travel With Us Section"
          hint="Show or hide the Why Travel With Us section on the homepage."
          checked={cfg.enabled}
          onChange={(v) => updateCfg({ enabled: v })}
          disabled={!canWrite}
        />

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className={LABEL_CLS}>Eyebrow</label>
            <input
              type="text"
              value={cfg.eyebrow}
              onChange={(e) => updateCfg({ eyebrow: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Headline</label>
            <input
              type="text"
              value={cfg.title}
              onChange={(e) => updateCfg({ title: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            />
          </div>
          <div className="md:col-span-2">
            <label className={LABEL_CLS}>Lead Subtitle</label>
            <textarea
              rows={2}
              value={cfg.subtitle}
              onChange={(e) => updateCfg({ subtitle: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            />
          </div>
          <div className="md:col-span-2">
            <label className={LABEL_CLS}>Body Copy</label>
            <textarea
              rows={3}
              value={cfg.body}
              onChange={(e) => updateCfg({ body: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>CTA Label</label>
            <input
              type="text"
              value={cfg.ctaLabel}
              onChange={(e) => updateCfg({ ctaLabel: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>CTA Link</label>
            <input
              type="text"
              value={cfg.ctaHref}
              onChange={(e) => updateCfg({ ctaHref: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            />
          </div>
        </div>

        {/* Highlights */}
        <div className="space-y-3 border-t border-slate-100 pt-5">
          <div className="flex items-center justify-between">
            <label className={LABEL_CLS}>Numbered Highlights</label>
            {canWrite && cfg.highlights.length < 12 && (
              <button
                type="button"
                onClick={() =>
                  updateCfg({ highlights: [...cfg.highlights, "New Safety Pillar"] })
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0f4c81] hover:bg-slate-50 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Highlight</span>
              </button>
            )}
          </div>
          <div className="space-y-2">
            {cfg.highlights.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="w-7 text-xs font-mono text-slate-400">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <input
                  type="text"
                  value={item}
                  disabled={!canWrite}
                  onChange={(e) => {
                    const next = [...cfg.highlights];
                    next[idx] = e.target.value;
                    updateCfg({ highlights: next });
                  }}
                  className={INPUT_CLS}
                />
                {canWrite && cfg.highlights.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      updateCfg({
                        highlights: cfg.highlights.filter((_, i) => i !== idx),
                      })
                    }
                    className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Image Upload */}
        <div className="space-y-3 border-t border-slate-100 pt-5">
          <label className={LABEL_CLS}>Section Photograph</label>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="h-28 w-44 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolveMediaUrl(cfg.image, REDESIGN_MEDIA.aboutExpedition)}
                alt="Why Travel With Us preview"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex-1 w-full space-y-2">
              <input
                type="text"
                value={cfg.image}
                onChange={(e) => updateCfg({ image: e.target.value })}
                className={INPUT_CLS}
                disabled={!canWrite}
              />
              {canWrite && (
                <label className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0f4c81] hover:bg-slate-50 cursor-pointer">
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  <span>{uploading ? "Uploading..." : "Upload Image"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => handleFile(e.target.files?.[0])}
                  />
                </label>
              )}
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/* 3. LUXURY TRIPS TAB                                                         */
/* ─────────────────────────────────────────────────────────────────────────── */

export function LuxuryTripsTab({
  form,
  setForm,
  canWrite,
  categories,
  trips,
  onSave,
}: {
  form: HomepageConfigDTO;
  setForm: React.Dispatch<React.SetStateAction<HomepageConfigDTO>>;
  canWrite: boolean;
  categories: TripCategoryDTO[];
  trips: AdminHomepageTripRef[];
  onSave: (e?: React.FormEvent) => void;
}) {
  const cfg = form.luxuryTripsConfig;
  const [query, setQuery] = useState("");
  const tripById = useMemo(
    () => new Map(trips.map((t) => [t.id, t])),
    [trips]
  );

  function updateCfg(patch: Partial<HomepageConfigDTO["luxuryTripsConfig"]>) {
    setForm((prev) => ({
      ...prev,
      luxuryTripsConfig: { ...prev.luxuryTripsConfig, ...patch },
    }));
  }

  const availableTrips = useMemo(() => {
    const selectedSet = new Set(cfg.tripIds);
    const q = query.trim().toLowerCase();
    return trips.filter((t) => {
      if (!t.isPublished || selectedSet.has(t.id)) return false;
      if (!q) return true;
      return `${t.name} ${t.area} ${t.country}`.toLowerCase().includes(q);
    });
  }, [trips, cfg.tripIds, query]);

  return (
    <form onSubmit={onSave} className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[#0f4c81]">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-heading text-xl font-bold text-[#1c1917]">
              Luxury Trips Showcase
            </h2>
            <p className="text-xs text-[#57534d]">
              Link a Luxury category and/or hand-pick specific signature trips for the asymmetric Luxury bento grid.
            </p>
          </div>
        </div>

        <SectionToggle
          label="Enable Luxury Trips Section"
          hint="Show or hide the Signature Luxury showcase on the homepage."
          checked={cfg.enabled}
          onChange={(v) => updateCfg({ enabled: v })}
          disabled={!canWrite}
        />

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className={LABEL_CLS}>Eyebrow</label>
            <input
              type="text"
              value={cfg.eyebrow}
              onChange={(e) => updateCfg({ eyebrow: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Title</label>
            <input
              type="text"
              value={cfg.title}
              onChange={(e) => updateCfg({ title: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            />
          </div>
          <div className="md:col-span-2">
            <label className={LABEL_CLS}>Subtitle</label>
            <textarea
              rows={2}
              value={cfg.subtitle}
              onChange={(e) => updateCfg({ subtitle: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Fallback Category Filter</label>
            <select
              value={cfg.categorySlug}
              onChange={(e) => updateCfg({ categorySlug: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            >
              <option value="">None (use hand-picked or featured trips)</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name} ({c.slug})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLS}>CTA Label</label>
              <input
                type="text"
                value={cfg.ctaLabel}
                onChange={(e) => updateCfg({ ctaLabel: e.target.value })}
                className={INPUT_CLS}
                disabled={!canWrite}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>CTA Link</label>
              <input
                type="text"
                value={cfg.ctaHref}
                onChange={(e) => updateCfg({ ctaHref: e.target.value })}
                className={INPUT_CLS}
                disabled={!canWrite}
              />
            </div>
          </div>
        </div>

        {/* Hand-picked Trips */}
        <div className="space-y-3 border-t border-slate-100 pt-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#1c1917]">
                Hand-Picked Luxury Trips ({cfg.tripIds.length})
              </h3>
              <p className="text-xs text-[#57534d]">
                First trip renders in the wide featured card; subsequent trips fill the side cards.
              </p>
            </div>
            {canWrite && cfg.tripIds.length > 0 && (
              <button
                type="button"
                onClick={() => updateCfg({ tripIds: [] })}
                className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
              >
                Clear hand-picked list
              </button>
            )}
          </div>

          {cfg.tripIds.length > 0 && (
            <div className="space-y-2">
              {cfg.tripIds.map((id, idx) => {
                const t = tripById.get(id);
                if (!t) return null;
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-xs font-mono text-slate-400 w-5 text-center">
                        {idx + 1}
                      </span>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={resolveMediaUrl(t.image, REDESIGN_MEDIA.tripKhumbu)}
                        alt={t.name}
                        className="h-10 w-14 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-[#1c1917]">
                          {t.name}
                        </div>
                        <div className="text-xs text-[#57534d]">
                          {t.days} days · {t.area}
                        </div>
                      </div>
                    </div>
                    {canWrite && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => {
                            const next = [...cfg.tripIds];
                            const [item] = next.splice(idx, 1);
                            next.splice(idx - 1, 0, item);
                            updateCfg({ tripIds: next });
                          }}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === cfg.tripIds.length - 1}
                          onClick={() => {
                            const next = [...cfg.tripIds];
                            const [item] = next.splice(idx, 1);
                            next.splice(idx + 1, 0, item);
                            updateCfg({ tripIds: next });
                          }}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateCfg({
                              tripIds: cfg.tripIds.filter((x) => x !== id),
                            })
                          }
                          className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {canWrite && (
            <div className="space-y-2 pt-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search published trips to add to Luxury showcase..."
                  className={`${INPUT_CLS} pl-9`}
                />
              </div>
              <div className="max-h-56 overflow-y-auto grid gap-2 sm:grid-cols-2">
                {availableTrips.slice(0, 12).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() =>
                      updateCfg({ tripIds: [...cfg.tripIds, t.id] })
                    }
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-2.5 text-left hover:border-[#0f4c81] cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-[#1c1917]">
                        {t.name}
                      </div>
                      <div className="truncate text-[11px] text-[#57534d]">
                        {t.days} days · {t.area}
                      </div>
                    </div>
                    <Plus className="h-4 w-4 text-[#0f4c81] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/* 4. BLOG POSTS SHOWCASE TAB                                                  */
/* ─────────────────────────────────────────────────────────────────────────── */

export function BlogShowcaseTab({
  form,
  setForm,
  canWrite,
  posts,
  onSave,
}: {
  form: HomepageConfigDTO;
  setForm: React.Dispatch<React.SetStateAction<HomepageConfigDTO>>;
  canWrite: boolean;
  posts: AdminHomepagePostOption[];
  onSave: (e?: React.FormEvent) => void;
}) {
  const cfg = form.blogShowcaseConfig;
  const publishedPosts = useMemo(
    () => posts.filter((p) => p.isPublished),
    [posts]
  );

  function updateCfg(patch: Partial<HomepageConfigDTO["blogShowcaseConfig"]>) {
    setForm((prev) => ({
      ...prev,
      blogShowcaseConfig: { ...prev.blogShowcaseConfig, ...patch },
    }));
  }

  function togglePost(id: string) {
    const exists = cfg.selectedPostIds.includes(id);
    const next = exists
      ? cfg.selectedPostIds.filter((x) => x !== id)
      : [...cfg.selectedPostIds, id].slice(0, 12);
    updateCfg({ selectedPostIds: next });
  }

  return (
    <form onSubmit={onSave} className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[#0f4c81]">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-heading text-xl font-bold text-[#1c1917]">
              Blog Posts Showcase
            </h2>
            <p className="text-xs text-[#57534d]">
              Control the Field Notes section copy and choose which published blog posts feature on the homepage.
            </p>
          </div>
        </div>

        <SectionToggle
          label="Enable Blog Showcase Section"
          hint="Show or hide the Field Notes / Blog Posts section on the homepage."
          checked={cfg.enabled}
          onChange={(v) => updateCfg({ enabled: v })}
          disabled={!canWrite}
        />

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className={LABEL_CLS}>Eyebrow</label>
            <input
              type="text"
              value={cfg.eyebrow}
              onChange={(e) => updateCfg({ eyebrow: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Section Title</label>
            <input
              type="text"
              value={cfg.title}
              onChange={(e) => updateCfg({ title: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            />
          </div>
          <div className="md:col-span-2">
            <label className={LABEL_CLS}>Subtitle</label>
            <textarea
              rows={2}
              value={cfg.subtitle}
              onChange={(e) => updateCfg({ subtitle: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>CTA Label</label>
            <input
              type="text"
              value={cfg.ctaLabel}
              onChange={(e) => updateCfg({ ctaLabel: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>CTA Link</label>
            <input
              type="text"
              value={cfg.ctaHref}
              onChange={(e) => updateCfg({ ctaHref: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            />
          </div>
        </div>

        <div className="space-y-3 border-t border-slate-100 pt-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#1c1917]">
                Published Blog Posts ({cfg.selectedPostIds.length} selected; leave empty for latest 3)
              </h3>
              <p className="text-xs text-[#57534d]">
                Select up to 12 posts to curate the homepage editorial grid.
              </p>
            </div>
            {canWrite && cfg.selectedPostIds.length > 0 && (
              <button
                type="button"
                onClick={() => updateCfg({ selectedPostIds: [] })}
                className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
              >
                Reset to latest posts
              </button>
            )}
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {publishedPosts.map((post) => {
              const selected = cfg.selectedPostIds.includes(post.id);
              return (
                <label
                  key={post.id}
                  className={`flex items-center gap-3 rounded-xl border p-3 cursor-pointer transition-colors ${
                    selected
                      ? "border-[#0f4c81] bg-[#0f4c81]/5"
                      : "border-slate-200 bg-slate-50/70 hover:border-slate-300"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selected}
                    disabled={!canWrite}
                    onChange={() => togglePost(post.id)}
                    className="h-4 w-4 rounded border-slate-300 text-[#0f4c81]"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={resolveMediaUrl(post.image, REDESIGN_MEDIA.blogGear)}
                    alt={post.title}
                    className="h-11 w-16 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-[#1c1917]">
                      {post.title}
                    </div>
                    <div className="text-xs text-[#57534d]">
                      {post.category} · {post.readingTimeMin} min read
                    </div>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      </div>
    </form>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/* 5. REVIEWS CURATION & BOOK NOW PANEL (EMBEDDED IN REVIEWS TAB)              */
/* ─────────────────────────────────────────────────────────────────────────── */

export function ReviewsBookNowPanel({
  form,
  setForm,
  canWrite,
  tripReviews,
}: {
  form: HomepageConfigDTO;
  setForm: React.Dispatch<React.SetStateAction<HomepageConfigDTO>>;
  canWrite: boolean;
  tripReviews: AdminHomepageTripReviewOption[];
}) {
  const cfg = form.reviewsShowcaseConfig;
  const publishedReviews = useMemo(
    () => tripReviews.filter((r) => r.isPublished),
    [tripReviews]
  );

  function updateCfg(
    patch: Partial<HomepageConfigDTO["reviewsShowcaseConfig"]>
  ) {
    setForm((prev) => ({
      ...prev,
      reviewsShowcaseConfig: { ...prev.reviewsShowcaseConfig, ...patch },
    }));
  }

  function toggleTripReview(id: string) {
    const exists = cfg.selectedTripReviewIds.includes(id);
    updateCfg({
      selectedTripReviewIds: exists
        ? cfg.selectedTripReviewIds.filter((x) => x !== id)
        : [...cfg.selectedTripReviewIds, id].slice(0, 24),
    });
  }

  function toggleGoogleReview(id: string) {
    const exists = cfg.selectedGoogleReviewIds.includes(id);
    updateCfg({
      selectedGoogleReviewIds: exists
        ? cfg.selectedGoogleReviewIds.filter((x) => x !== id)
        : [...cfg.selectedGoogleReviewIds, id].slice(0, 24),
    });
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
      <div className="border-b border-slate-100 pb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[#0f4c81]">
          <MessageSquareQuote className="h-5 w-5" />
        </div>
        <div>
          <h2 className="font-heading text-xl font-bold text-[#1c1917]">
            Curated Website &amp; Google Reviews + Book Now Panel
          </h2>
          <p className="text-xs text-[#57534d]">
            Select which published trip reviews and Google Reviews display alongside the right-hand Book Now conversion panel.
          </p>
        </div>
      </div>

      {/* Book Now Panel Copy */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className={LABEL_CLS}>Book Now Eyebrow</label>
          <input
            type="text"
            value={cfg.bookNowEyebrow}
            onChange={(e) => updateCfg({ bookNowEyebrow: e.target.value })}
            className={INPUT_CLS}
            disabled={!canWrite}
          />
        </div>
        <div>
          <label className={LABEL_CLS}>Book Now CTA Button Label</label>
          <input
            type="text"
            value={cfg.bookNowCtaLabel}
            onChange={(e) => updateCfg({ bookNowCtaLabel: e.target.value })}
            className={INPUT_CLS}
            disabled={!canWrite}
          />
        </div>
        <div>
          <label className={LABEL_CLS}>Book Now Title</label>
          <input
            type="text"
            value={cfg.bookNowTitle}
            onChange={(e) => updateCfg({ bookNowTitle: e.target.value })}
            className={INPUT_CLS}
            disabled={!canWrite}
          />
        </div>
        <div>
          <label className={LABEL_CLS}>Book Now Subtitle</label>
          <input
            type="text"
            value={cfg.bookNowSubtitle}
            onChange={(e) => updateCfg({ bookNowSubtitle: e.target.value })}
            className={INPUT_CLS}
            disabled={!canWrite}
          />
        </div>
      </div>

      {/* Website TripReview selector */}
      <div className="space-y-3 border-t border-slate-100 pt-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#1c1917]">
              Website Trip Reviews ({cfg.selectedTripReviewIds.length} selected; empty = latest published)
            </h3>
            <p className="text-xs text-[#57534d]">
              Pick verified traveler reviews submitted on trip pages.
            </p>
          </div>
          {canWrite && cfg.selectedTripReviewIds.length > 0 && (
            <button
              type="button"
              onClick={() => updateCfg({ selectedTripReviewIds: [] })}
              className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
            >
              Clear selection
            </button>
          )}
        </div>
        {publishedReviews.length === 0 ? (
          <p className="text-xs text-slate-500 italic">
            No published TripReview records found yet — curated Admin Reviews below will display automatically.
          </p>
        ) : (
          <div className="max-h-64 overflow-y-auto grid gap-2 sm:grid-cols-2">
            {publishedReviews.map((rev) => {
              const checked = cfg.selectedTripReviewIds.includes(rev.id);
              return (
                <label
                  key={rev.id}
                  className={`flex items-start gap-2.5 rounded-xl border p-3 cursor-pointer ${
                    checked
                      ? "border-[#0f4c81] bg-[#0f4c81]/5"
                      : "border-slate-200 bg-slate-50/70"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={!canWrite}
                    onChange={() => toggleTripReview(rev.id)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0f4c81]"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#1c1917]">
                      {rev.authorName} · {rev.rating}★ ({rev.tripName})
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-[11px] text-[#57534d]">
                      {rev.comment}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* Google Review selector */}
      <div className="space-y-3 border-t border-slate-100 pt-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#1c1917]">
              Featured Google Reviews ({cfg.selectedGoogleReviewIds.length} selected; empty = show all)
            </h3>
            <p className="text-xs text-[#57534d]">
              Choose specific Google Reviews from the list below to feature on the homepage.
            </p>
          </div>
          {canWrite && cfg.selectedGoogleReviewIds.length > 0 && (
            <button
              type="button"
              onClick={() => updateCfg({ selectedGoogleReviewIds: [] })}
              className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
            >
              Show all
            </button>
          )}
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {form.googleReviewsItems.map((rev) => {
            const checked = cfg.selectedGoogleReviewIds.includes(rev.id);
            return (
              <label
                key={rev.id}
                className={`flex items-start gap-2.5 rounded-xl border p-3 cursor-pointer ${
                  checked
                    ? "border-[#0f4c81] bg-[#0f4c81]/5"
                    : "border-slate-200 bg-slate-50/70"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={!canWrite}
                  onChange={() => toggleGoogleReview(rev.id)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0f4c81]"
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#1c1917]">
                    {rev.authorName} · {rev.rating}★ ({rev.relativeTime})
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-[11px] text-[#57534d]">
                    {rev.comment}
                  </p>
                </div>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/* 6. GOODWILL SECTION TAB                                                     */
/* ─────────────────────────────────────────────────────────────────────────── */

export function GoodwillTab({
  form,
  setForm,
  canWrite,
  onStatus,
  onSave,
}: {
  form: HomepageConfigDTO;
  setForm: React.Dispatch<React.SetStateAction<HomepageConfigDTO>>;
  canWrite: boolean;
  onStatus: (msg: { type: "ok" | "err"; text: string }) => void;
  onSave: (e?: React.FormEvent) => void;
}) {
  const cfg = form.goodwillConfig;
  const [uploading, setUploading] = useState(false);

  function updateCfg(patch: Partial<HomepageConfigDTO["goodwillConfig"]>) {
    setForm((prev) => ({
      ...prev,
      goodwillConfig: { ...prev.goodwillConfig, ...patch },
    }));
  }

  async function handleUploadFiles(files: FileList | null) {
    if (!files || files.length === 0 || !canWrite) return;
    setUploading(true);
    const added: { url: string; caption?: string }[] = [];
    for (const file of Array.from(files)) {
      const res = await uploadAdminImage(file, "goodwill");
      if (!res.ok) {
        onStatus({ type: "err", text: res.error });
      } else {
        added.push({ url: res.url, caption: "" });
      }
    }
    setUploading(false);
    if (added.length > 0) {
      updateCfg({ images: [...cfg.images, ...added].slice(0, 16) });
      onStatus({
        type: "ok",
        text: `Uploaded ${added.length} Goodwill image(s). Click Save Homepage to publish.`,
      });
    }
  }

  return (
    <form onSubmit={onSave} className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[#0f4c81]">
            <HeartHandshake className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-heading text-xl font-bold text-[#1c1917]">
              Goodwill &amp; Mountain Stewardship Section
            </h2>
            <p className="text-xs text-[#57534d]">
              Edit your responsible tourism story, commitments, and multi-photo gallery with captions and ordering.
            </p>
          </div>
        </div>

        <SectionToggle
          label="Enable Goodwill Section"
          hint="Show or hide the Mountain Goodwill / Stewardship section on the homepage."
          checked={cfg.enabled}
          onChange={(v) => updateCfg({ enabled: v })}
          disabled={!canWrite}
        />

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className={LABEL_CLS}>Eyebrow</label>
            <input
              type="text"
              value={cfg.eyebrow}
              onChange={(e) => updateCfg({ eyebrow: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Section Title</label>
            <input
              type="text"
              value={cfg.title}
              onChange={(e) => updateCfg({ title: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            />
          </div>
          <div className="md:col-span-2">
            <label className={LABEL_CLS}>Lead Paragraph</label>
            <textarea
              rows={2}
              value={cfg.lead}
              onChange={(e) => updateCfg({ lead: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            />
          </div>
          <div className="md:col-span-2">
            <label className={LABEL_CLS}>Story Body</label>
            <textarea
              rows={4}
              value={cfg.body}
              onChange={(e) => updateCfg({ body: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>CTA Label</label>
            <input
              type="text"
              value={cfg.ctaLabel}
              onChange={(e) => updateCfg({ ctaLabel: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>CTA Link</label>
            <input
              type="text"
              value={cfg.ctaHref}
              onChange={(e) => updateCfg({ ctaHref: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            />
          </div>
        </div>

        {/* Highlights */}
        <div className="space-y-3 border-t border-slate-100 pt-5">
          <div className="flex items-center justify-between">
            <label className={LABEL_CLS}>Stewardship Commitments</label>
            {canWrite && cfg.highlights.length < 12 && (
              <button
                type="button"
                onClick={() =>
                  updateCfg({
                    highlights: [...cfg.highlights, "New Commitment"],
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0f4c81] hover:bg-slate-50 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Commitment</span>
              </button>
            )}
          </div>
          <div className="space-y-2">
            {cfg.highlights.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={item}
                  disabled={!canWrite}
                  onChange={(e) => {
                    const next = [...cfg.highlights];
                    next[idx] = e.target.value;
                    updateCfg({ highlights: next });
                  }}
                  className={INPUT_CLS}
                />
                {canWrite && cfg.highlights.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      updateCfg({
                        highlights: cfg.highlights.filter((_, i) => i !== idx),
                      })
                    }
                    className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Multi-image Goodwill Gallery */}
        <div className="space-y-4 border-t border-slate-100 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[#1c1917]">
                Goodwill Photo Gallery ({cfg.images.length})
              </h3>
              <p className="text-xs text-[#57534d]">
                Upload multiple photos, edit captions, reorder, or remove items.
              </p>
            </div>
            {canWrite && cfg.images.length < 16 && (
              <label className="inline-flex items-center gap-2 rounded-xl bg-[#0f4c81] hover:bg-[#0a355f] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
                {uploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                <span>{uploading ? "Uploading..." : "Upload Photos"}</span>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  disabled={uploading}
                  onChange={(e) => handleUploadFiles(e.target.files)}
                />
              </label>
            )}
          </div>

          <div className="space-y-3">
            {cfg.images.map((img, idx) => (
              <div
                key={`${img.url}-${idx}`}
                className="flex flex-col sm:flex-row items-start sm:items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={resolveMediaUrl(img.url, REDESIGN_MEDIA.aboutExpedition)}
                  alt={img.caption || `Goodwill image ${idx + 1}`}
                  className="h-20 w-28 rounded-lg object-cover shrink-0 border border-slate-200"
                />
                <div className="flex-1 w-full space-y-2">
                  <input
                    type="text"
                    placeholder="Image URL (/api/uploads/goodwill/...)"
                    value={img.url}
                    disabled={!canWrite}
                    onChange={(e) => {
                      const next = [...cfg.images];
                      next[idx] = { ...next[idx], url: e.target.value };
                      updateCfg({ images: next });
                    }}
                    className={INPUT_CLS}
                  />
                  <input
                    type="text"
                    placeholder="Caption (optional)"
                    value={img.caption ?? ""}
                    disabled={!canWrite}
                    onChange={(e) => {
                      const next = [...cfg.images];
                      next[idx] = { ...next[idx], caption: e.target.value };
                      updateCfg({ images: next });
                    }}
                    className={INPUT_CLS}
                  />
                </div>
                {canWrite && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => {
                        const next = [...cfg.images];
                        const [item] = next.splice(idx, 1);
                        next.splice(idx - 1, 0, item);
                        updateCfg({ images: next });
                      }}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === cfg.images.length - 1}
                      onClick={() => {
                        const next = [...cfg.images];
                        const [item] = next.splice(idx, 1);
                        next.splice(idx + 1, 0, item);
                        updateCfg({ images: next });
                      }}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateCfg({
                          images: cfg.images.filter((_, i) => i !== idx),
                        })
                      }
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </form>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/* 7. FOOTER EDITOR TAB                                                        */
/* ─────────────────────────────────────────────────────────────────────────── */

export function FooterEditorTab({
  form,
  setForm,
  canWrite,
  onStatus,
  onSave,
}: {
  form: HomepageConfigDTO;
  setForm: React.Dispatch<React.SetStateAction<HomepageConfigDTO>>;
  canWrite: boolean;
  onStatus: (msg: { type: "ok" | "err"; text: string }) => void;
  onSave: (e?: React.FormEvent) => void;
}) {
  const cfg = form.footerConfig;
  const [uploading, setUploading] = useState(false);

  function updateCfg(patch: Partial<HomepageConfigDTO["footerConfig"]>) {
    setForm((prev) => ({
      ...prev,
      footerConfig: { ...prev.footerConfig, ...patch },
    }));
  }

  function updateColumn(colIdx: number, nextCol: FooterColumnDTO) {
    const next = [...cfg.columns];
    next[colIdx] = nextCol;
    updateCfg({ columns: next });
  }

  async function handleBgUpload(file: File | undefined) {
    if (!file || !canWrite) return;
    setUploading(true);
    const res = await uploadAdminImage(file, "footer");
    setUploading(false);
    if (!res.ok) {
      onStatus({ type: "err", text: res.error });
      return;
    }
    updateCfg({ backgroundImage: res.url });
    onStatus({
      type: "ok",
      text: "Footer silhouette image uploaded. Click Save Homepage to publish.",
    });
  }

  return (
    <form onSubmit={onSave} className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[#0f4c81]">
            <PanelBottom className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-heading text-xl font-bold text-[#1c1917]">
              Dawn Footer Editor
            </h2>
            <p className="text-xs text-[#57534d]">
              Customize the pre-footer CTA, brand summary, coordinates, copyright text, newsletter form toggle, silhouette image, and navigation columns.
            </p>
          </div>
        </div>

        <SectionToggle
          label="Show Newsletter Signup in Footer"
          hint="Displays the live email subscription form connected to POST /api/newsletter."
          checked={cfg.showNewsletter}
          onChange={(v) => updateCfg({ showNewsletter: v })}
          disabled={!canWrite}
        />

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className={LABEL_CLS}>Pre-Footer CTA Title</label>
            <input
              type="text"
              value={cfg.ctaTitle}
              onChange={(e) => updateCfg({ ctaTitle: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLS}>CTA Button Label</label>
              <input
                type="text"
                value={cfg.ctaLabel}
                onChange={(e) => updateCfg({ ctaLabel: e.target.value })}
                className={INPUT_CLS}
                disabled={!canWrite}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>CTA Button Link</label>
              <input
                type="text"
                value={cfg.ctaHref}
                onChange={(e) => updateCfg({ ctaHref: e.target.value })}
                className={INPUT_CLS}
                disabled={!canWrite}
              />
            </div>
          </div>
          <div className="md:col-span-2">
            <label className={LABEL_CLS}>Pre-Footer CTA Subtitle</label>
            <textarea
              rows={2}
              value={cfg.ctaSubtitle}
              onChange={(e) => updateCfg({ ctaSubtitle: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            />
          </div>
          <div className="md:col-span-2">
            <label className={LABEL_CLS}>Brand Summary</label>
            <textarea
              rows={2}
              value={cfg.brandSummary}
              onChange={(e) => updateCfg({ brandSummary: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Coordinates Telemetry Text</label>
            <input
              type="text"
              value={cfg.coordinatesText}
              onChange={(e) => updateCfg({ coordinatesText: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>
              Copyright Text (leave empty to auto-use Site Name)
            </label>
            <input
              type="text"
              placeholder="Auto: © 2026 [Site Name]. All rights reserved."
              value={cfg.copyrightText}
              onChange={(e) => updateCfg({ copyrightText: e.target.value })}
              className={INPUT_CLS}
              disabled={!canWrite}
            />
          </div>
        </div>

        {/* Background Silhouette Image */}
        <div className="space-y-3 border-t border-slate-100 pt-5">
          <label className={LABEL_CLS}>Footer Mountain Silhouette Image</label>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="h-24 w-44 overflow-hidden rounded-xl border border-slate-200 bg-[#090D16] shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolveMediaUrl(
                  cfg.backgroundImage,
                  REDESIGN_MEDIA.footerMountains
                )}
                alt="Footer mountain silhouette"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex-1 w-full space-y-2">
              <input
                type="text"
                value={cfg.backgroundImage}
                onChange={(e) => updateCfg({ backgroundImage: e.target.value })}
                className={INPUT_CLS}
                disabled={!canWrite}
              />
              {canWrite && (
                <label className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0f4c81] hover:bg-slate-50 cursor-pointer">
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  <span>
                    {uploading ? "Uploading..." : "Upload Silhouette Image"}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => handleBgUpload(e.target.files?.[0])}
                  />
                </label>
              )}
            </div>
          </div>
        </div>

        {/* Link Columns */}
        <div className="space-y-4 border-t border-slate-100 pt-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#1c1917]">
                Footer Navigation Columns ({cfg.columns.length}/5)
              </h3>
              <p className="text-xs text-[#57534d]">
                Add, rename, or reorder link columns rendered in the Dawn Footer.
              </p>
            </div>
            {canWrite && cfg.columns.length < 5 && (
              <button
                type="button"
                onClick={() =>
                  updateCfg({
                    columns: [
                      ...cfg.columns,
                      {
                        title: "New Column",
                        links: [{ label: "Contact", href: "/contact" }],
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0f4c81] hover:bg-slate-50 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Column</span>
              </button>
            )}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {cfg.columns.map((col, colIdx) => (
              <div
                key={colIdx}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={col.title}
                    disabled={!canWrite}
                    onChange={(e) =>
                      updateColumn(colIdx, { ...col, title: e.target.value })
                    }
                    placeholder="Column Title"
                    className={`${INPUT_CLS} font-semibold`}
                  />
                  {canWrite && cfg.columns.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateCfg({
                          columns: cfg.columns.filter((_, i) => i !== colIdx),
                        })
                      }
                      className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Delete column"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  {col.links.map((lnk, lnkIdx) => (
                    <div key={lnkIdx} className="grid grid-cols-[1fr_1fr_auto] gap-2">
                      <input
                        type="text"
                        value={lnk.label}
                        disabled={!canWrite}
                        placeholder="Label"
                        onChange={(e) => {
                          const links = [...col.links];
                          links[lnkIdx] = {
                            ...links[lnkIdx],
                            label: e.target.value,
                          };
                          updateColumn(colIdx, { ...col, links });
                        }}
                        className={INPUT_CLS}
                      />
                      <input
                        type="text"
                        value={lnk.href}
                        disabled={!canWrite}
                        placeholder="/path"
                        onChange={(e) => {
                          const links = [...col.links];
                          links[lnkIdx] = {
                            ...links[lnkIdx],
                            href: e.target.value,
                          };
                          updateColumn(colIdx, { ...col, links });
                        }}
                        className={INPUT_CLS}
                      />
                      {canWrite && (
                        <button
                          type="button"
                          onClick={() =>
                            updateColumn(colIdx, {
                              ...col,
                              links: col.links.filter((_, i) => i !== lnkIdx),
                            })
                          }
                          className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                  {canWrite && col.links.length < 10 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateColumn(colIdx, {
                          ...col,
                          links: [
                            ...col.links,
                            { label: "New Link", href: "/destinations" },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0f4c81] hover:underline cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Link</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {canWrite && (
        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0f4c81] hover:bg-[#0a355f] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            <Check className="h-4 w-4" />
            <span>Save Footer Settings</span>
          </button>
        </div>
      )}
    </form>
  );
}
