"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  Check,
  Compass,
  Eye,
  Globe,
  HeartHandshake,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Loader2,
  Mountain,
  Newspaper,
  PanelBottom,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { authFetch } from "@/lib/auth/client";
import {
  isValidUploadedBrandLogo,
  REDESIGN_MEDIA,
  resolveMediaUrl,
} from "@/lib/media";
import type {
  DestinationRegionDTO,
  GoogleReviewItemDTO,
  HomepageConfigDTO,
  HomepageReviewItemDTO,
  TripCategoryDTO,
} from "@/lib/types";
import AdminShell, { type AdminIdentityDTO } from "./AdminShell";
import {
  BlogShowcaseTab,
  CategoriesShowcaseTab,
  FooterEditorTab,
  GoodwillTab,
  LuxuryTripsTab,
  ReviewsBookNowPanel,
  WhyTravelTab,
  type AdminHomepagePostOption,
  type AdminHomepageTripReviewOption,
} from "@/app/admin/homepage/_components/StorefrontSectionTabs";

export interface AdminHomepageTripOption {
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

type StudioTab =
  | "hero"
  | "about"
  | "categories"
  | "why-travel"
  | "luxury"
  | "blog"
  | "reviews"
  | "goodwill"
  | "footer"
  | "brand";

const INPUT_CLS =
  "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#1c1917] placeholder:text-slate-400 focus:border-[#2D634E] focus:outline-none focus:ring-2 focus:ring-[#2D634E]/15";

const LABEL_CLS =
  "block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5";

function ToggleRow({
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
        className="mt-0.5 h-5 w-5 rounded border-slate-300 text-[#2D634E] accent-[#2D634E] focus:ring-[#2D634E] cursor-pointer shrink-0"
      />
    </label>
  );
}

export default function AdminHomepageClient({
  admin,
  permissions,
  canWrite,
  initialConfig,
  trips,
  categories = [],
  posts = [],
  tripReviews = [],
}: {
  admin: AdminIdentityDTO;
  permissions: readonly string[];
  canWrite: boolean;
  initialConfig: HomepageConfigDTO;
  trips: AdminHomepageTripOption[];
  regions?: DestinationRegionDTO[];
  categories?: TripCategoryDTO[];
  posts?: AdminHomepagePostOption[];
  tripReviews?: AdminHomepageTripReviewOption[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<StudioTab>("hero");
  const [form, setForm] = useState<HomepageConfigDTO>(initialConfig);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<
    "brandLogoUrl" | "aboutMainImage" | null
  >(null);
  const [statusMsg, setStatusMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  async function handleImageUpload(
    field: "brandLogoUrl" | "aboutMainImage",
    folder: "branding" | "about",
    file: File | undefined
  ) {
    if (!file || !canWrite) return;
    setUploadingField(field);
    setStatusMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);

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
        setStatusMsg({
          type: "err",
          text: json.error || "Image upload failed.",
        });
        return;
      }

      setForm((prev) => ({ ...prev, [field]: json.url! }));
      setStatusMsg({
        type: "ok",
        text: "Image uploaded. Click Save Homepage to publish changes.",
      });
    } catch {
      setStatusMsg({
        type: "err",
        text: "Network error while uploading media.",
      });
    } finally {
      setUploadingField(null);
    }
  }

  async function handleSave(e?: React.FormEvent) {
    e?.preventDefault();
    if (!canWrite) return;
    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await authFetch("/api/admin/homepage", {
        method: "PATCH",
        body: JSON.stringify(form),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        config?: HomepageConfigDTO;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setStatusMsg({
          type: "err",
          text: json.error || "Unable to save homepage configuration.",
        });
        return;
      }
      if (json.config) {
        setForm(json.config);
      }
      setStatusMsg({
        type: "ok",
        text: "Homepage configuration saved and published to the live storefront.",
      });
      router.refresh();
    } catch {
      setStatusMsg({
        type: "err",
        text: "Network error while saving homepage configuration.",
      });
    } finally {
      setSaving(false);
    }
  }

  const brandName = form.brandShortName?.trim() || "Nepal Society Treks";
  const hasUploadedLogo = isValidUploadedBrandLogo(form.brandLogoUrl);

  const sectionTabs: Array<{
    id: StudioTab;
    label: string;
    Icon: typeof ImageIcon;
    enabled?: boolean;
  }> = [
    { id: "hero", label: "Hero", Icon: ImageIcon, enabled: true },
    {
      id: "about",
      label: "1. About Us",
      Icon: BookOpen,
      enabled: form.aboutEnabled,
    },
    {
      id: "categories",
      label: "2. Categories",
      Icon: Layers,
      enabled: form.categoryShowcaseConfig.enabled,
    },
    {
      id: "why-travel",
      label: "3. Why Travel",
      Icon: ShieldCheck,
      enabled: form.whyTravelConfig.enabled,
    },
    {
      id: "luxury",
      label: "4. Luxury Trips",
      Icon: Sparkles,
      enabled: form.luxuryTripsConfig.enabled,
    },
    {
      id: "blog",
      label: "5. Blog Showcase",
      Icon: Newspaper,
      enabled: form.blogShowcaseConfig.enabled,
    },
    {
      id: "reviews",
      label: "6. Reviews & Book",
      Icon: Star,
      enabled: form.reviewsEnabled,
    },
    {
      id: "goodwill",
      label: "7. Goodwill",
      Icon: HeartHandshake,
      enabled: form.goodwillConfig.enabled,
    },
    { id: "footer", label: "8. Footer", Icon: PanelBottom, enabled: true },
    { id: "brand", label: "Brand & Header", Icon: Mountain },
  ];

  const previewEyebrow = (
    form.heroEyebrow?.trim() || "Curated Himalayan & Alpine Treks"
  ).replace(/^\d+\s*[\/—–-]\s*/, "");
  const previewHeadline = form.heroHeadline?.trim() || "Walk Above the Clouds";
  const previewSubtitle =
    form.heroSubtitle?.trim() ||
    "Handcrafted small-group treks led by certified mountain guides.";

  return (
    <AdminShell
      admin={admin}
      permissions={permissions}
      title="Homepage Studio"
      subtitle="Edit every live section of the Alpine Sage Mist storefront — Hero copy, About Us, Categories, Why Travel, Luxury Trips, Blog Showcase, Reviews & Book Now, Goodwill, Footer, and Brand identity."
      actions={
        <>
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-[#1c1917] hover:border-[#2D634E] hover:text-[#2D634E] transition-colors"
          >
            <Eye className="h-4 w-4 text-[#2D634E]" />
            <span>Preview Live Homepage</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          {canWrite && (
            <button
              type="button"
              onClick={() => handleSave()}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2D634E] hover:bg-[#214D3C] px-5 py-2 text-sm font-semibold text-white transition-colors shadow-xs cursor-pointer disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Check className="h-4 w-4" />
              )}
              <span>{saving ? "Saving..." : "Save Homepage"}</span>
            </button>
          )}
        </>
      }
    >
      {statusMsg && (
        <div
          className={`flex items-center justify-between gap-4 rounded-2xl border px-4 py-3 text-sm font-medium ${
            statusMsg.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          <span>{statusMsg.text}</span>
          <button
            type="button"
            onClick={() => setStatusMsg(null)}
            className="rounded-lg p-1 hover:bg-black/5 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Section Tabs (Matches Exact Vertical Order of Live Storefront) */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200 bg-white p-2 shadow-xs">
        {sectionTabs.map(({ id, label, Icon, enabled }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-[13px] font-semibold transition-all cursor-pointer ${
                active
                  ? "bg-[#15201B] text-white shadow-xs"
                  : "text-[#57534d] hover:bg-slate-100 hover:text-[#1c1917]"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{label}</span>
              {enabled !== undefined && (
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    enabled
                      ? active
                        ? "bg-[#88BFA1]"
                        : "bg-emerald-500"
                      : "bg-slate-300"
                  }`}
                  title={enabled ? "Section visible" : "Section hidden"}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* LIVE STOREFRONT PREVIEW (Mirrors Current Alpine Sage Mist + Liquid Glass Hero & 8-Section Flow) */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-[#ECF0EB]/70 px-5 py-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#15201B]">
            <LayoutTemplate className="h-4 w-4 text-[#2D634E]" />
            <span>Live Storefront Preview</span>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-medium text-[#3A4A42]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2D634E]/20 bg-white/80 px-2.5 py-0.5">
              <span className="h-2 w-2 rounded-full bg-[#2D634E]" />
              <span>Alpine Sage Mist · Liquid Glass</span>
            </span>
            <span className="hidden sm:inline font-mono text-[10px] text-[#62746A]">
              #ECF0EB · #2D634E · #111C18
            </span>
          </div>
        </div>

        {/* Simulated Live Hero + Floating Liquid Glass Pill Header */}
        <div
          className="relative w-full h-[270px] sm:h-[310px] overflow-hidden select-none"
          style={{
            background:
              "linear-gradient(180deg, #4B5D77 0%, #7C8799 42%, #C9A690 76%, #E2B89A 100%)",
          }}
        >
          {/* Floating Header Row: Outside Left Brand + Centered Translucent Glass Pill */}
          <div className="relative z-30 flex items-center justify-between gap-3 px-4 sm:px-6 pt-3.5">
            <div className="flex items-center gap-2 shrink-0">
              {hasUploadedLogo ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={form.brandLogoUrl!}
                  alt={brandName}
                  className="h-6 w-auto max-w-[110px] object-contain drop-shadow"
                />
              ) : (
                <Mountain className="h-4 w-4 text-white drop-shadow" />
              )}
              <span className="text-xs font-bold tracking-tight text-white drop-shadow">
                {brandName}
              </span>
            </div>

            <div className="hidden md:flex items-center gap-3 rounded-full border border-white/55 bg-white/45 backdrop-blur-md px-4 py-1.5 text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#15201B] shadow-sm">
              <span>Trekking Regions ▾</span>
              <span>Activities ▾</span>
              <span>All Destinations</span>
              <span>Blog</span>
              <span>Company ▾</span>
              <span>Travel Info ▾</span>
              <span>Contact</span>
              <span>Compare</span>
              <span className="rounded-full bg-white/80 px-2 py-0.5 text-[9px] font-bold">
                EN ▾
              </span>
              <span className="rounded-full bg-white/80 px-2 py-0.5 text-[9px] font-bold text-[#2D634E]">
                $ USD ▾
              </span>
            </div>

            <div className="hidden lg:block w-16 shrink-0" />
          </div>

          {/* Optical Sun Disc */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[18%] left-[47%] -translate-x-1/2 h-20 w-20 sm:h-24 sm:w-24 rounded-full"
            style={{
              background:
                "radial-gradient(circle, #FFFDF8 0%, #FFEFC8 48%, rgba(255,210,152,0.45) 75%, transparent 100%)",
              boxShadow: "0 0 55px 16px rgba(255, 226, 178, 0.45)",
            }}
          />

          {/* Mountain Foreground Peak */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={REDESIGN_MEDIA.mountainForeground}
            alt=""
            className="pointer-events-none absolute inset-0 z-10 h-full w-full object-cover object-[center_18%]"
          />

          {/* Soaring Birds */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={REDESIGN_MEDIA.birds}
            alt=""
            className="pointer-events-none absolute right-[18%] top-[18%] z-20 w-24 sm:w-32 opacity-85"
          />

          {/* Lower Valley Cloud Mist + Smooth #ECF0EB Transition */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-20"
            style={{
              background:
                "linear-gradient(to top, #ECF0EB 0%, rgba(236,240,235,0.72) 45%, transparent 100%)",
            }}
          />

          {/* Left-Aligned Live Hero Typography */}
          <div className="relative z-30 flex h-[calc(100%-52px)] items-center px-6 sm:px-10 pb-6">
            <div className="max-w-md space-y-2.5">
              {previewEyebrow && (
                <span className="inline-flex rounded-full border border-white/35 bg-white/20 backdrop-blur-md px-3 py-1 text-[9.5px] font-semibold uppercase tracking-[0.11em] text-white shadow-xs">
                  {previewEyebrow}
                </span>
              )}
              <h4 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight leading-[1.06] text-white drop-shadow-[0_2px_16px_rgba(17,28,24,0.38)]">
                {previewHeadline}
              </h4>
              {previewSubtitle && (
                <p className="text-xs sm:text-[13px] text-white/90 leading-relaxed drop-shadow-[0_1px_10px_rgba(17,28,24,0.32)] line-clamp-2">
                  {previewSubtitle}
                </p>
              )}
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/35 bg-[#15201B]/40 backdrop-blur-md px-3.5 py-1.5 text-[11px] font-semibold text-white">
                <span>Explore now</span>
                <ArrowRight className="h-3 w-3" />
              </span>
            </div>
          </div>
        </div>

        {/* 8-Section Interactive Flow Bar */}
        <div className="border-t border-[#15201B]/10 bg-[#ECF0EB] px-4 py-2.5 flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#62746A] mr-1">
            Page Flow:
          </span>
          {(
            [
              { id: "about", name: "1. About Us", on: form.aboutEnabled },
              {
                id: "categories",
                name: "2. Categories",
                on: form.categoryShowcaseConfig.enabled,
              },
              {
                id: "why-travel",
                name: "3. Why Travel",
                on: form.whyTravelConfig.enabled,
              },
              {
                id: "luxury",
                name: "4. Luxury",
                on: form.luxuryTripsConfig.enabled,
              },
              {
                id: "blog",
                name: "5. Blog",
                on: form.blogShowcaseConfig.enabled,
              },
              {
                id: "reviews",
                name: "6. Reviews & Book",
                on: form.reviewsEnabled,
              },
              {
                id: "goodwill",
                name: "7. Goodwill",
                on: form.goodwillConfig.enabled,
              },
              { id: "footer", name: "8. Footer", on: true },
            ] as const
          ).map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => setTab(sec.id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-all cursor-pointer ${
                tab === sec.id
                  ? "border-[#2D634E] bg-[#2D634E] text-white"
                  : sec.on
                    ? "border-white/80 bg-white/75 text-[#15201B] hover:border-[#2D634E]/45"
                    : "border-slate-300/80 bg-white/40 text-slate-500 line-through"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  tab === sec.id
                    ? "bg-[#88BFA1]"
                    : sec.on
                      ? "bg-emerald-600"
                      : "bg-slate-400"
                }`}
              />
              <span>{sec.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* TAB 0: HERO SECTION (Live Layered Mountain & Sun Hero Copy) */}
      {tab === "hero" && (
        <form onSubmit={handleSave} className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="font-heading text-xl font-bold text-[#1c1917]">
                Hero Headline &amp; Opening Copy
              </h2>
              <p className="text-xs text-[#57534d]">
                Controls the frosted eyebrow pill, main headline, and subtitle displayed over the animated Himalayan mountain peak, optical sunset arc, soaring birds, and drifting valley clouds.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className={LABEL_CLS}>Eyebrow Pill Label</label>
                <input
                  type="text"
                  placeholder="Curated Himalayan & Alpine Treks"
                  value={form.heroEyebrow}
                  onChange={(e) =>
                    setForm({ ...form, heroEyebrow: e.target.value })
                  }
                  className={INPUT_CLS}
                  disabled={!canWrite}
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Shown inside the frosted glass pill directly above the main headline.
                </p>
              </div>
              <div>
                <label className={LABEL_CLS}>Hero Display Headline</label>
                <input
                  type="text"
                  placeholder="Walk Above the Clouds"
                  value={form.heroHeadline}
                  onChange={(e) =>
                    setForm({ ...form, heroHeadline: e.target.value })
                  }
                  className={INPUT_CLS}
                  disabled={!canWrite}
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Keep concise (3–5 words) so it balances cleanly beside the snowy peak.
                </p>
              </div>
              <div className="md:col-span-2">
                <label className={LABEL_CLS}>Hero Subtitle</label>
                <textarea
                  rows={2}
                  placeholder="Handcrafted small-group treks led by certified mountain guides."
                  value={form.heroSubtitle}
                  onChange={(e) =>
                    setForm({ ...form, heroSubtitle: e.target.value })
                  }
                  className={INPUT_CLS}
                  disabled={!canWrite}
                />
              </div>
            </div>

            <div className="rounded-xl border border-[#2D634E]/20 bg-[#ECF0EB]/60 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-[#15201B]">
                  Scroll-Choreographed Himalayan Hero Assets Active
                </p>
                <p className="text-[11px] text-[#3A4A42]">
                  Uses the multi-layered cutout peak, optical setting sun, soaring birds, and alpine valley clouds engineered for smooth GSAP scroll transitions into Section 1 (About Us).
                </p>
              </div>
              <Link
                href="/"
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#2D634E]/30 bg-white px-3.5 py-2 text-xs font-semibold text-[#2D634E] hover:bg-[#2D634E] hover:text-white transition-colors shrink-0"
              >
                <span>View Motion Live</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </form>
      )}

      {/* TAB 1: ABOUT US SECTION */}
      {tab === "about" && (
        <form onSubmit={handleSave} className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-heading text-xl font-bold text-[#1c1917]">
                  Section 1 — About Us
                </h2>
                <p className="text-xs text-[#57534d]">
                  Edit the homepage About story, 4-column Liquid Glass stats bar, right-hand expedition photograph, and CTA button. To edit the full standalone /about page, open Company &amp; Pages Manager.
                </p>
              </div>
              <Link
                href="/admin/company"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#2D634E]/30 bg-[#ECF0EB]/70 px-4 py-2 text-xs font-semibold text-[#2D634E] hover:bg-[#2D634E] hover:text-white transition-colors shrink-0"
              >
                <span>Edit Full /about Page</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <ToggleRow
              label="Enable About Us Section"
              hint="Show or hide Section 1 (About Us) directly below the Hero mountain clouds."
              checked={form.aboutEnabled}
              onChange={(v) => setForm({ ...form, aboutEnabled: v })}
              disabled={!canWrite}
            />

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className={LABEL_CLS}>Eyebrow Label</label>
                <input
                  type="text"
                  placeholder="About Us"
                  value={form.aboutEyebrow}
                  onChange={(e) =>
                    setForm({ ...form, aboutEyebrow: e.target.value })
                  }
                  className={INPUT_CLS}
                  disabled={!canWrite}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Section Heading</label>
                <input
                  type="text"
                  value={form.aboutTitle}
                  onChange={(e) =>
                    setForm({ ...form, aboutTitle: e.target.value })
                  }
                  className={INPUT_CLS}
                  disabled={!canWrite}
                />
              </div>
              <div className="md:col-span-2">
                <label className={LABEL_CLS}>Lead Paragraph</label>
                <textarea
                  rows={2}
                  value={form.aboutLead}
                  onChange={(e) =>
                    setForm({ ...form, aboutLead: e.target.value })
                  }
                  className={INPUT_CLS}
                  disabled={!canWrite}
                />
              </div>
              <div className="md:col-span-2">
                <label className={LABEL_CLS}>Story Paragraph</label>
                <textarea
                  rows={3}
                  value={form.aboutBody}
                  onChange={(e) =>
                    setForm({ ...form, aboutBody: e.target.value })
                  }
                  className={INPUT_CLS}
                  disabled={!canWrite}
                />
              </div>
            </div>

            {/* Right-Column Feature Photograph */}
            <div className="space-y-2.5 border-t border-slate-100 pt-5">
              <label className={LABEL_CLS}>
                Feature Photograph (Right Column)
              </label>
              <div className="grid gap-4 md:grid-cols-12 items-start">
                <div className="md:col-span-7 space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={form.aboutMainImage}
                      onChange={(e) =>
                        setForm({ ...form, aboutMainImage: e.target.value })
                      }
                      className={INPUT_CLS}
                      disabled={!canWrite}
                    />
                    <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#1c1917] hover:border-[#2D634E] hover:text-[#2D634E] cursor-pointer shrink-0">
                      {uploadingField === "aboutMainImage" ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4" />
                      )}
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        disabled={!canWrite || uploadingField !== null}
                        onChange={(e) =>
                          handleImageUpload(
                            "aboutMainImage",
                            "about",
                            e.target.files?.[0]
                          )
                        }
                      />
                    </label>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Recommended landscape 16:11 photo. Styled in monochrome editorial contrast that warms into full color on hover.
                  </p>
                </div>
                <div className="md:col-span-5">
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-slate-200 bg-[#DFE8DF]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={resolveMediaUrl(
                        form.aboutMainImage,
                        REDESIGN_MEDIA.aboutExpedition
                      )}
                      alt="About Us feature preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 4-Column Liquid Glass Stats Bar */}
            <div className="space-y-3 border-t border-slate-100 pt-5">
              <div className="flex items-center justify-between">
                <div>
                  <label className={LABEL_CLS}>
                    Liquid Glass Statistics Bar (Up to 4)
                  </label>
                  <p className="text-[11px] text-slate-500 -mt-1">
                    Displayed on both the Homepage About Us section and the standalone /about page.
                  </p>
                </div>
                {canWrite && form.aboutStats.length < 4 && (
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        aboutStats: [
                          ...form.aboutStats,
                          { value: "100%", label: "Safety Record" },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-[#2D634E] hover:bg-[#214D3C] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Stat</span>
                  </button>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {form.aboutStats.map((stat, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase text-slate-500">
                        Stat #{idx + 1}
                      </span>
                      {canWrite && form.aboutStats.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setForm({
                              ...form,
                              aboutStats: form.aboutStats.filter(
                                (_, i) => i !== idx
                              ),
                            })
                          }
                          className="text-rose-600 hover:text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      placeholder="Value (e.g. 18+)"
                      value={stat.value}
                      disabled={!canWrite}
                      onChange={(e) => {
                        const next = [...form.aboutStats];
                        next[idx] = { ...next[idx], value: e.target.value };
                        setForm({ ...form, aboutStats: next });
                      }}
                      className={INPUT_CLS}
                    />
                    <input
                      type="text"
                      placeholder="Label (e.g. Years Guiding)"
                      value={stat.label}
                      disabled={!canWrite}
                      onChange={(e) => {
                        const next = [...form.aboutStats];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setForm({ ...form, aboutStats: next });
                      }}
                      className={INPUT_CLS}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Primary CTA */}
            <div className="grid gap-4 sm:grid-cols-2 border-t border-slate-100 pt-5">
              <div>
                <label className={LABEL_CLS}>Button Label</label>
                <input
                  type="text"
                  placeholder="About Us"
                  value={form.aboutCtaLabel}
                  onChange={(e) =>
                    setForm({ ...form, aboutCtaLabel: e.target.value })
                  }
                  className={INPUT_CLS}
                  disabled={!canWrite}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Button Link</label>
                <input
                  type="text"
                  placeholder="/about"
                  value={form.aboutCtaHref}
                  onChange={(e) =>
                    setForm({ ...form, aboutCtaHref: e.target.value })
                  }
                  className={INPUT_CLS}
                  disabled={!canWrite}
                />
              </div>
            </div>
          </div>
        </form>
      )}

      {/* TAB 2: CATEGORIES SHOWCASE */}
      {tab === "categories" && (
        <CategoriesShowcaseTab
          form={form}
          setForm={setForm}
          canWrite={canWrite}
          categories={categories}
          trips={trips}
          onSave={handleSave}
        />
      )}

      {/* TAB 3: WHY TRAVEL WITH US */}
      {tab === "why-travel" && (
        <WhyTravelTab
          form={form}
          setForm={setForm}
          canWrite={canWrite}
          onStatus={setStatusMsg}
          onSave={handleSave}
        />
      )}

      {/* TAB 4: LUXURY TRIPS */}
      {tab === "luxury" && (
        <LuxuryTripsTab
          form={form}
          setForm={setForm}
          canWrite={canWrite}
          categories={categories}
          trips={trips}
          onSave={handleSave}
        />
      )}

      {/* TAB 5: BLOG SHOWCASE */}
      {tab === "blog" && (
        <BlogShowcaseTab
          form={form}
          setForm={setForm}
          canWrite={canWrite}
          posts={posts}
          onSave={handleSave}
        />
      )}

      {/* TAB 6: REVIEWS & BOOK NOW */}
      {tab === "reviews" && (
        <form onSubmit={handleSave} className="space-y-6">
          <ReviewsBookNowPanel
            form={form}
            setForm={setForm}
            canWrite={canWrite}
            tripReviews={tripReviews}
          />

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="font-heading text-xl font-bold text-[#1c1917]">
                Section 6 — Reviews Header &amp; Visibility
              </h2>
              <p className="text-xs text-[#57534d]">
                Displayed on the left column beside the Direct Book Now panel, with a sliding Liquid Glass toggle between Website Reviews and Google Reviews.
              </p>
            </div>

            <ToggleRow
              label="Show Traveler Reviews Column"
              hint="Toggle OFF to hide the left Reviews column and center the Direct Book Now card cleanly."
              checked={form.reviewsEnabled}
              onChange={(v) => setForm({ ...form, reviewsEnabled: v })}
              disabled={!canWrite}
            />

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className={LABEL_CLS}>Section Eyebrow</label>
                <input
                  type="text"
                  value={form.reviewsEyebrow}
                  onChange={(e) =>
                    setForm({ ...form, reviewsEyebrow: e.target.value })
                  }
                  className={INPUT_CLS}
                  disabled={!canWrite}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Section Heading</label>
                <input
                  type="text"
                  value={form.reviewsTitle}
                  onChange={(e) =>
                    setForm({ ...form, reviewsTitle: e.target.value })
                  }
                  className={INPUT_CLS}
                  disabled={!canWrite}
                />
              </div>
              <div className="md:col-span-2">
                <label className={LABEL_CLS}>Section Subtitle (Optional)</label>
                <input
                  type="text"
                  value={form.reviewsSubtitle}
                  onChange={(e) =>
                    setForm({ ...form, reviewsSubtitle: e.target.value })
                  }
                  className={INPUT_CLS}
                  disabled={!canWrite}
                />
              </div>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            {/* CURATED ADMIN WEBSITE REVIEWS */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-heading text-lg font-bold text-[#1c1917]">
                    Website Reviews Tab ({form.reviewsAdminItems.length})
                  </h3>
                  <p className="text-xs text-[#57534d]">
                    Extra curated testimonials shown alongside published Trip Reviews (unless you hand-pick specific Trip Reviews above).
                  </p>
                </div>
                {canWrite && form.reviewsAdminItems.length < 20 && (
                  <button
                    type="button"
                    onClick={() => {
                      const nextItem: HomepageReviewItemDTO = {
                        id: `adm-rev-${Date.now().toString(36)}`,
                        authorName: "New Traveler",
                        authorOrigin: "Paris, France",
                        tripName: "Everest Base Camp Trek",
                        rating: 5,
                        title: "Unforgettable mountain experience",
                        comment: "Share verified traveler feedback here...",
                        dateLabel: "Nov 2026",
                        verified: true,
                        visible: true,
                      };
                      setForm({
                        ...form,
                        reviewsAdminItems: [
                          nextItem,
                          ...form.reviewsAdminItems,
                        ],
                      });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#2D634E] hover:bg-[#214D3C] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Review</span>
                  </button>
                )}
              </div>

              <div>
                <label className={LABEL_CLS}>Website Reviews Tab Label</label>
                <input
                  type="text"
                  placeholder="Website Reviews"
                  value={form.reviewsAdminTitle}
                  onChange={(e) =>
                    setForm({ ...form, reviewsAdminTitle: e.target.value })
                  }
                  className={INPUT_CLS}
                  disabled={!canWrite}
                />
              </div>

              <div className="space-y-3 max-h-[30rem] overflow-y-auto pr-1">
                {form.reviewsAdminItems.map((rev, idx) => (
                  <div
                    key={rev.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-4 text-xs font-semibold text-slate-700">
                        <label className="inline-flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={rev.visible}
                            disabled={!canWrite}
                            onChange={(e) => {
                              const next = [...form.reviewsAdminItems];
                              next[idx] = {
                                ...next[idx],
                                visible: e.target.checked,
                              };
                              setForm({ ...form, reviewsAdminItems: next });
                            }}
                            className="h-4 w-4 rounded border-slate-300 accent-[#2D634E]"
                          />
                          <span>Visible</span>
                        </label>
                        <label className="inline-flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={rev.verified}
                            disabled={!canWrite}
                            onChange={(e) => {
                              const next = [...form.reviewsAdminItems];
                              next[idx] = {
                                ...next[idx],
                                verified: e.target.checked,
                              };
                              setForm({ ...form, reviewsAdminItems: next });
                            }}
                            className="h-4 w-4 rounded border-slate-300 accent-[#2D634E]"
                          />
                          <span>Verified Guest</span>
                        </label>
                      </div>

                      {canWrite && (
                        <ReviewOrderButtons
                          index={idx}
                          total={form.reviewsAdminItems.length}
                          onMove={(delta) => {
                            const target = idx + delta;
                            if (
                              target < 0 ||
                              target >= form.reviewsAdminItems.length
                            ) {
                              return;
                            }
                            const copy = [...form.reviewsAdminItems];
                            const [moved] = copy.splice(idx, 1);
                            copy.splice(target, 0, moved);
                            setForm({ ...form, reviewsAdminItems: copy });
                          }}
                          onRemove={() =>
                            setForm({
                              ...form,
                              reviewsAdminItems: form.reviewsAdminItems.filter(
                                (_, i) => i !== idx
                              ),
                            })
                          }
                        />
                      )}
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        placeholder="Author Name"
                        value={rev.authorName}
                        disabled={!canWrite}
                        onChange={(e) => {
                          const next = [...form.reviewsAdminItems];
                          next[idx] = {
                            ...next[idx],
                            authorName: e.target.value,
                          };
                          setForm({ ...form, reviewsAdminItems: next });
                        }}
                        className={INPUT_CLS}
                      />
                      <input
                        type="text"
                        placeholder="City, Country"
                        value={rev.authorOrigin}
                        disabled={!canWrite}
                        onChange={(e) => {
                          const next = [...form.reviewsAdminItems];
                          next[idx] = {
                            ...next[idx],
                            authorOrigin: e.target.value,
                          };
                          setForm({ ...form, reviewsAdminItems: next });
                        }}
                        className={INPUT_CLS}
                      />
                      <input
                        type="text"
                        placeholder="Trek / Trip Name"
                        value={rev.tripName}
                        disabled={!canWrite}
                        onChange={(e) => {
                          const next = [...form.reviewsAdminItems];
                          next[idx] = {
                            ...next[idx],
                            tripName: e.target.value,
                          };
                          setForm({ ...form, reviewsAdminItems: next });
                        }}
                        className={INPUT_CLS}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={rev.rating}
                          disabled={!canWrite}
                          onChange={(e) => {
                            const next = [...form.reviewsAdminItems];
                            next[idx] = {
                              ...next[idx],
                              rating: Number(e.target.value),
                            };
                            setForm({ ...form, reviewsAdminItems: next });
                          }}
                          className={INPUT_CLS}
                        >
                          {[5, 4, 3, 2, 1].map((n) => (
                            <option key={n} value={n}>
                              {n} {n === 1 ? "Star" : "Stars"}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          placeholder="Date (e.g. Oct 2026)"
                          value={rev.dateLabel}
                          disabled={!canWrite}
                          onChange={(e) => {
                            const next = [...form.reviewsAdminItems];
                            next[idx] = {
                              ...next[idx],
                              dateLabel: e.target.value,
                            };
                            setForm({ ...form, reviewsAdminItems: next });
                          }}
                          className={INPUT_CLS}
                        />
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Guest review text..."
                        value={rev.comment}
                        disabled={!canWrite}
                        onChange={(e) => {
                          const next = [...form.reviewsAdminItems];
                          next[idx] = { ...next[idx], comment: e.target.value };
                          setForm({ ...form, reviewsAdminItems: next });
                        }}
                        className={`${INPUT_CLS} sm:col-span-2`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* GOOGLE REVIEWS MANAGER */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-heading text-lg font-bold text-[#1c1917]">
                    Google Reviews Tab ({form.googleReviewsItems.length})
                  </h3>
                  <p className="text-xs text-[#57534d]">
                    Auto-syncs live when Google Place ID + GOOGLE_PLACES_API_KEY are set, or displays curated Google reviews below.
                  </p>
                </div>
                {canWrite && form.googleReviewsItems.length < 20 && (
                  <button
                    type="button"
                    onClick={() => {
                      const nextGoogle: GoogleReviewItemDTO = {
                        id: `goog-rev-${Date.now().toString(36)}`,
                        authorName: "Google Reviewer",
                        authorPhotoUrl: null,
                        rating: 5,
                        comment: "Add verified Google review quote...",
                        relativeTime: "2 weeks ago",
                      };
                      setForm({
                        ...form,
                        googleReviewsItems: [
                          nextGoogle,
                          ...form.googleReviewsItems,
                        ],
                      });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#2D634E] hover:bg-[#214D3C] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Google Review</span>
                  </button>
                )}
              </div>

              <ToggleRow
                label="Show Google Reviews Tab"
                hint="Display the Google Reviews tab and verified rating badge in the Reviews section."
                checked={form.googleReviewsEnabled}
                onChange={(v) => setForm({ ...form, googleReviewsEnabled: v })}
                disabled={!canWrite}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLS}>Google Reviews Tab Label</label>
                  <input
                    type="text"
                    placeholder="Google Reviews"
                    value={form.googleReviewsTitle}
                    onChange={(e) =>
                      setForm({ ...form, googleReviewsTitle: e.target.value })
                    }
                    className={INPUT_CLS}
                    disabled={!canWrite}
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Google Place ID (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. ChIJ..."
                    value={form.googleReviewsPlaceId ?? ""}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        googleReviewsPlaceId: e.target.value || null,
                      })
                    }
                    className={INPUT_CLS}
                    disabled={!canWrite}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL_CLS}>Google Maps / Review URL</label>
                  <input
                    type="text"
                    value={form.googleReviewsUrl}
                    onChange={(e) =>
                      setForm({ ...form, googleReviewsUrl: e.target.value })
                    }
                    className={INPUT_CLS}
                    disabled={!canWrite}
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Overall Rating (1.0–5.0)</label>
                  <input
                    type="number"
                    step="0.1"
                    min={1}
                    max={5}
                    value={form.googleReviewsRating}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        googleReviewsRating: Math.min(
                          5,
                          Math.max(1, Number(e.target.value) || 4.9)
                        ),
                      })
                    }
                    className={INPUT_CLS}
                    disabled={!canWrite}
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Total Verified Review Count</label>
                  <input
                    type="number"
                    min={0}
                    max={1000000}
                    value={form.googleReviewsTotalCount}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        googleReviewsTotalCount: Math.max(
                          0,
                          Number(e.target.value) || 0
                        ),
                      })
                    }
                    className={INPUT_CLS}
                    disabled={!canWrite}
                  />
                </div>
              </div>

              <div className="space-y-3 max-h-[26rem] overflow-y-auto pr-1">
                {form.googleReviewsItems.map((rev, idx) => (
                  <div
                    key={rev.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-600">
                        Google Review #{idx + 1}
                      </span>
                      {canWrite && (
                        <ReviewOrderButtons
                          index={idx}
                          total={form.googleReviewsItems.length}
                          onMove={(delta) => {
                            const target = idx + delta;
                            if (
                              target < 0 ||
                              target >= form.googleReviewsItems.length
                            ) {
                              return;
                            }
                            const copy = [...form.googleReviewsItems];
                            const [moved] = copy.splice(idx, 1);
                            copy.splice(target, 0, moved);
                            setForm({ ...form, googleReviewsItems: copy });
                          }}
                          onRemove={() =>
                            setForm({
                              ...form,
                              googleReviewsItems:
                                form.googleReviewsItems.filter(
                                  (_, i) => i !== idx
                                ),
                            })
                          }
                        />
                      )}
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <input
                        type="text"
                        placeholder="Reviewer Name"
                        value={rev.authorName}
                        disabled={!canWrite}
                        onChange={(e) => {
                          const next = [...form.googleReviewsItems];
                          next[idx] = {
                            ...next[idx],
                            authorName: e.target.value,
                          };
                          setForm({ ...form, googleReviewsItems: next });
                        }}
                        className={INPUT_CLS}
                      />
                      <input
                        type="text"
                        placeholder="e.g. 3 weeks ago"
                        value={rev.relativeTime}
                        disabled={!canWrite}
                        onChange={(e) => {
                          const next = [...form.googleReviewsItems];
                          next[idx] = {
                            ...next[idx],
                            relativeTime: e.target.value,
                          };
                          setForm({ ...form, googleReviewsItems: next });
                        }}
                        className={INPUT_CLS}
                      />
                      <select
                        value={rev.rating}
                        disabled={!canWrite}
                        onChange={(e) => {
                          const next = [...form.googleReviewsItems];
                          next[idx] = {
                            ...next[idx],
                            rating: Number(e.target.value),
                          };
                          setForm({ ...form, googleReviewsItems: next });
                        }}
                        className={INPUT_CLS}
                      >
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={n}>
                            {n} {n === 1 ? "Star" : "Stars"}
                          </option>
                        ))}
                      </select>
                      <textarea
                        rows={2}
                        placeholder="Google review comment..."
                        value={rev.comment}
                        disabled={!canWrite}
                        onChange={(e) => {
                          const next = [...form.googleReviewsItems];
                          next[idx] = { ...next[idx], comment: e.target.value };
                          setForm({ ...form, googleReviewsItems: next });
                        }}
                        className={`${INPUT_CLS} sm:col-span-3`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </form>
      )}

      {/* TAB 7: GOODWILL */}
      {tab === "goodwill" && (
        <GoodwillTab
          form={form}
          setForm={setForm}
          canWrite={canWrite}
          onStatus={setStatusMsg}
          onSave={handleSave}
        />
      )}

      {/* TAB 8: FOOTER */}
      {tab === "footer" && (
        <FooterEditorTab
          form={form}
          setForm={setForm}
          canWrite={canWrite}
          onStatus={setStatusMsg}
          onSave={handleSave}
        />
      )}

      {/* TAB 9: BRAND IDENTITY & HEADER SHORTCUTS */}
      {tab === "brand" && (
        <form onSubmit={handleSave} className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="font-heading text-xl font-bold text-[#1c1917]">
                Brand Identity &amp; Floating Header
              </h2>
              <p className="text-xs text-[#57534d]">
                Control the brand name and logo displayed outside the left side of the floating Liquid Glass header, inside the Dawn Footer, and across storefront headings.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className={LABEL_CLS}>Brand Display Name</label>
                <input
                  type="text"
                  value={form.brandShortName}
                  onChange={(e) =>
                    setForm({ ...form, brandShortName: e.target.value })
                  }
                  className={INPUT_CLS}
                  disabled={!canWrite}
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Used dynamically across the floating header, Why Travel With Us heading, and footer copyright.
                </p>
              </div>

              <div>
                <label className={LABEL_CLS}>Brand Logo Image (Optional)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Leave empty for clean alpine mountain mark"
                    value={form.brandLogoUrl ?? ""}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        brandLogoUrl: e.target.value || null,
                      })
                    }
                    className={INPUT_CLS}
                    disabled={!canWrite}
                  />
                  <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#1c1917] hover:border-[#2D634E] hover:text-[#2D634E] cursor-pointer shrink-0">
                    {uploadingField === "brandLogoUrl" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      disabled={!canWrite || uploadingField !== null}
                      onChange={(e) =>
                        handleImageUpload(
                          "brandLogoUrl",
                          "branding",
                          e.target.files?.[0]
                        )
                      }
                    />
                  </label>
                  {canWrite && form.brandLogoUrl && (
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, brandLogoUrl: null })}
                      title="Clear custom logo"
                      className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-500 hover:border-rose-300 hover:text-rose-600 cursor-pointer shrink-0"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                {hasUploadedLogo && (
                  <div className="mt-2.5 inline-flex items-center gap-3 rounded-xl border border-slate-200 bg-[#15201B] px-3.5 py-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={form.brandLogoUrl!}
                      alt={brandName}
                      className="h-7 w-auto object-contain"
                    />
                    <span className="text-xs font-semibold text-white">
                      {brandName}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Active Locked Design System Summary */}
            <div className="rounded-xl border border-[#2D634E]/20 bg-[#ECF0EB]/70 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#2D634E]">
                  Active Storefront Theme — Option A: Alpine Sage Mist
                </p>
                <span className="text-[11px] font-medium text-[#3A4A42]">
                  DM Sans + Inter · Apple Liquid Glass
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                {[
                  { label: "Sage Canvas", hex: "#ECF0EB" },
                  { label: "Deep Ink", hex: "#15201B" },
                  { label: "Himalayan Pine", hex: "#2D634E" },
                  { label: "Soft Sage", hex: "#88BFA1" },
                  { label: "Spruce Dusk Footer", hex: "#111C18" },
                ].map((swatch) => (
                  <span
                    key={swatch.hex}
                    className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/80 px-3 py-1 text-[11px] font-medium text-[#15201B]"
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-black/15"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    <span>{swatch.label}</span>
                    <span className="font-mono text-[10px] text-slate-500">
                      {swatch.hex}
                    </span>
                  </span>
                ))}
              </div>
            </div>

            {/* Dynamic Navigation & Utility Shortcuts */}
            <div className="space-y-3 border-t border-slate-100 pt-5">
              <div>
                <h3 className="font-heading text-sm font-bold text-[#1c1917]">
                  Floating Header Dropdowns &amp; Switchers (Auto-Synced)
                </h3>
                <p className="text-xs text-[#57534d]">
                  The floating Liquid Glass pill header automatically populates its mega-menus, Company links, Travel Info links, Languages, and Currencies from these admin managers:
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    title: "Trekking Regions",
                    desc: "Mega-menu regions & countries",
                    href: "/admin/taxonomy",
                    Icon: Compass,
                  },
                  {
                    title: "Activities",
                    desc: "Mega-menu trip categories",
                    href: "/admin/categories",
                    Icon: Layers,
                  },
                  {
                    title: "Company & Travel Info",
                    desc: "Dropdown links & /about page",
                    href: "/admin/company",
                    Icon: BookOpen,
                  },
                  {
                    title: "Languages & Currency",
                    desc: "Header flags & pricing mode",
                    href: "/admin/settings",
                    Icon: Globe,
                  },
                ].map(({ title, desc, href, Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    className="group rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 hover:border-[#2D634E]/50 hover:bg-[#ECF0EB]/50 transition-all space-y-1"
                  >
                    <div className="flex items-center justify-between text-[#2D634E]">
                      <Icon className="h-4 w-4" />
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-50 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="text-xs font-bold text-[#1c1917]">
                      {title}
                    </div>
                    <p className="text-[11px] text-[#57534d]">{desc}</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </form>
      )}
    </AdminShell>
  );
}

function ReviewOrderButtons({
  index,
  total,
  onMove,
  onRemove,
}: {
  index: number;
  total: number;
  onMove: (delta: -1 | 1) => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-center gap-1 shrink-0">
      <button
        type="button"
        onClick={() => onMove(-1)}
        disabled={index === 0}
        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 disabled:opacity-30 cursor-pointer"
        title="Move up"
      >
        <ArrowUp className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={() => onMove(1)}
        disabled={index === total - 1}
        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 disabled:opacity-30 cursor-pointer"
        title="Move down"
      >
        <ArrowDown className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={onRemove}
        className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
        title="Delete review"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
