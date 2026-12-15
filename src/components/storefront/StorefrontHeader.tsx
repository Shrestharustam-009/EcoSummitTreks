"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";
import { CountryFlag } from "@/components/icons/CountryFlag";
import { useStorefrontPreferences } from "@/components/redesign/StorefrontPreferencesProvider";
import { getCurrencyMeta } from "@/lib/currency";
import { getLanguageMeta } from "@/lib/localization";
import { isValidUploadedBrandLogo } from "@/lib/media";
import type {
  CompanyNavItemDTO,
  DestinationTaxonomyDTO,
  HomepageConfigDTO,
  NavTripDTO,
  SiteSettingDTO,
  TravelInfoNavItemDTO,
} from "@/lib/types";
import GlassMegaMenu from "./GlassMegaMenu";

type NavDropdownKey = "regions" | "activities" | "company" | "travel-info";
type OpenMenuKey = NavDropdownKey | "lang" | "currency" | null;

interface HeaderItem {
  id: string;
  label: string;
  href?: string;
  dropdown?: NavDropdownKey;
  isCompare?: boolean;
}

export default function StorefrontHeader({
  homepageConfig,
  settings,
  taxonomy,
  navTrips = [],
  companyNavItems = [],
  travelInfoNavItems = [],
}: {
  homepageConfig: HomepageConfigDTO;
  settings: SiteSettingDTO;
  taxonomy?: DestinationTaxonomyDTO;
  navTrips?: NavTripDTO[];
  companyNavItems?: CompanyNavItemDTO[];
  travelInfoNavItems?: TravelInfoNavItemDTO[];
}) {
  const pathname = usePathname();
  const {
    localizationConfig,
    language,
    setLanguage,
    t,
    currencyConfig,
    currency,
    setCurrency,
    compareSlugs,
  } = useStorefrontPreferences();

  const [condensed, setCondensed] = useState(false);
  const [pastDarkHero, setPastDarkHero] = useState(false);
  const [hiddenForTripNav, setHiddenForTripNav] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<NavDropdownKey | null>(
    null
  );
  const [openMenu, setOpenMenu] = useState<OpenMenuKey>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [bubble, setBubble] = useState<{
    left: number;
    width: number;
    opacity: number;
  }>({ left: 0, width: 0, opacity: 0 });

  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const pillRef = useRef<HTMLDivElement | null>(null);
  const megaMenuRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const brandName = homepageConfig.brandShortName || settings.siteName;
  const hasUploadedLogo = isValidUploadedBrandLogo(homepageConfig.brandLogoUrl);

  const showLanguageSelector = localizationConfig.enabledLanguages.length > 1;
  const showCurrencySelector = currencyConfig.enabledCurrencies.length > 1;
  const activeLangMeta = getLanguageMeta(language);
  const activeCurrencyMeta = getCurrencyMeta(currency);

  const isTripDetailRoute = useMemo(() => {
    if (!pathname || !pathname.startsWith("/destinations/")) return false;
    const rest = pathname.slice("/destinations/".length);
    if (!rest || rest.includes("/")) return false;
    return !["country", "region", "category"].includes(rest);
  }, [pathname]);

  const hasDarkTopHero =
    pathname === "/" ||
    pathname === "/process" ||
    Boolean(pathname?.startsWith("/destinations/")) ||
    Boolean(pathname?.startsWith("/route/"));
  const isOverDarkHero = hasDarkTopHero && !pastDarkHero && !mobileOpen;
  const isHeaderHidden = isTripDetailRoute && hiddenForTripNav && !mobileOpen;

  const activeRegions = useMemo(
    () => (taxonomy?.regions ?? []).filter((r) => r.isActive),
    [taxonomy]
  );
  const activeCountries = useMemo(
    () =>
      (taxonomy?.countries ?? []).filter(
        (c) => c.isActive && c.slug !== "nepal"
      ),
    [taxonomy]
  );
  const activeCategories = useMemo(
    () => (taxonomy?.categories ?? []).filter((c) => c.isActive),
    [taxonomy]
  );

  const companyLinks = useMemo(() => {
    const items: { label: string; href: string }[] = [];
    const seen = new Set<string>();
    for (const sub of companyNavItems) {
      const href =
        sub.slug === "about" || sub.slug === "about-us"
          ? "/about"
          : `/company/${encodeURIComponent(sub.slug)}`;
      if (seen.has(href)) continue;
      seen.add(href);
      items.push({ label: sub.navLabel, href });
    }
    if (!seen.has("/about")) {
      items.unshift({ label: "About Us", href: "/about" });
    }
    if (!seen.has("/company/legal-documents")) {
      items.push({ label: "Legal Documents", href: "/company/legal-documents" });
    }
    return items;
  }, [companyNavItems]);

  const travelInfoLinks = useMemo(() => {
    return travelInfoNavItems.map((sub) => ({
      label: sub.navLabel,
      href: `/travel-info/${encodeURIComponent(sub.slug)}`,
    }));
  }, [travelInfoNavItems]);

  const navItems: HeaderItem[] = useMemo(
    () => [
      {
        id: "regions",
        label: "Trekking Regions",
        dropdown: "regions",
      },
      {
        id: "activities",
        label: "Activities",
        dropdown: "activities",
      },
      {
        id: "destinations",
        label: "All Destinations",
        href: "/destinations",
      },
      {
        id: "blog",
        label: "Blog",
        href: "/blog",
      },
      {
        id: "company",
        label: "Company",
        dropdown: "company",
      },
      {
        id: "travel-info",
        label: "Travel Info",
        dropdown: "travel-info",
      },
      {
        id: "contact",
        label: "Contact",
        href: "/contact",
      },
      {
        id: "compare",
        label: t("nav.compare", "Compare"),
        href: "/compare",
        isCompare: true,
      },
    ],
    [t]
  );

  const activeIdx = useMemo(() => {
    return navItems.findIndex((item) => {
      if (item.dropdown === "regions") {
        return Boolean(
          pathname?.startsWith("/destinations/region/") ||
            pathname?.startsWith("/treks") ||
            pathname?.startsWith("/route/")
        );
      }
      if (item.dropdown === "activities") {
        return Boolean(pathname?.startsWith("/destinations/category/"));
      }
      if (item.dropdown === "company") {
        return Boolean(
          pathname === "/about" || pathname?.startsWith("/company/")
        );
      }
      if (item.dropdown === "travel-info") {
        return Boolean(pathname?.startsWith("/travel-info"));
      }
      if (item.href === "/destinations") {
        return (
          pathname === "/destinations" ||
          (Boolean(pathname?.startsWith("/destinations/")) &&
            !pathname?.startsWith("/destinations/region/") &&
            !pathname?.startsWith("/destinations/category/"))
        );
      }
      return Boolean(
        item.href &&
          (pathname === item.href || pathname?.startsWith(`${item.href}/`))
      );
    });
  }, [navItems, pathname]);

  const openDropdownIdx =
    openMenu &&
    openMenu !== "lang" &&
    openMenu !== "currency"
      ? navItems.findIndex((item) => item.dropdown === openMenu)
      : -1;

  const targetIdx =
    hoveredIdx !== null
      ? hoveredIdx
      : openDropdownIdx >= 0
        ? openDropdownIdx
        : activeIdx >= 0
          ? activeIdx
          : null;

  const syncBubble = useCallback(() => {
    if (targetIdx === null) {
      setBubble((prev) =>
        prev.opacity === 0 ? prev : { ...prev, opacity: 0 }
      );
      return;
    }
    const el = itemRefs.current[targetIdx];
    if (!el) return;
    setBubble({
      left: el.offsetLeft,
      width: el.offsetWidth,
      opacity: 1,
    });
  }, [targetIdx]);

  useEffect(() => {
    syncBubble();
    const raf = requestAnimationFrame(syncBubble);
    window.addEventListener("resize", syncBubble);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", syncBubble);
    };
  }, [syncBubble, condensed, language, compareSlugs.length]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setCondensed(y > 48);
      const darkThreshold =
        pathname === "/"
          ? Math.max(420, Math.round(window.innerHeight * 1.55))
          : 260;
      setPastDarkHero(y > darkThreshold);

      if (isTripDetailRoute) {
        const heroEl = document.getElementById("gallery-top");
        const shouldHide = heroEl
          ? heroEl.getBoundingClientRect().bottom <= 74
          : y > 360;
        setHiddenForTripNav(shouldHide);
      } else {
        setHiddenForTripNav(false);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname, isTripDetailRoute]);

  useEffect(() => {
    if (hiddenForTripNav) {
      setOpenMenu(null);
    }
  }, [hiddenForTripNav]);

  useEffect(() => {
    setMobileOpen(false);
    setMobileExpanded(null);
    setOpenMenu(null);
  }, [pathname]);

  useEffect(() => {
    if (!openMenu) return;
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        pillRef.current?.contains(target) ||
        megaMenuRef.current?.contains(target)
      ) {
        return;
      }
      setOpenMenu(null);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [openMenu]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setOpenMenu(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  const cancelScheduledClose = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleDropdownClose = () => {
    cancelScheduledClose();
    closeTimerRef.current = setTimeout(() => {
      setOpenMenu((prev) =>
        prev === "lang" || prev === "currency" ? prev : null
      );
    }, 160);
  };

  const renderDropdownPanel = (key: NavDropdownKey) => {
    if (key === "regions") {
      return (
        <div className="glass-sunset w-[280px] rounded-2xl !bg-[#F4E9E0]/97 p-2 shadow-[0_22px_48px_-14px_rgba(33,23,21,0.3)]">
          <div className="space-y-0.5 max-h-[65vh] overflow-y-auto">
            {activeRegions.map((region) => (
              <Link
                key={region.id}
                href={`/destinations/region/${encodeURIComponent(region.slug)}`}
                onClick={() => setOpenMenu(null)}
                className="group/item flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[14px] font-medium text-[#211715] hover:bg-white/85 hover:text-[#A8432E] transition-colors"
              >
                <span className="truncate">{region.name}</span>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-45 group-hover/item:opacity-100 group-hover/item:translate-x-0.5 transition-all" />
              </Link>
            ))}

            {activeCountries.length > 0 && (
              <div className="my-1.5 border-t border-[#211715]/10 pt-1.5">
                <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.09em] text-[#78655E]">
                  More Himalayan Countries
                </p>
                {activeCountries.map((country) => (
                  <Link
                    key={country.id}
                    href={`/destinations/country/${encodeURIComponent(country.slug)}`}
                    onClick={() => setOpenMenu(null)}
                    className="group/item flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[14px] font-medium text-[#4A3C37] hover:bg-white/85 hover:text-[#A8432E] transition-colors"
                  >
                    <span className="truncate">{country.name}</span>
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-45 group-hover/item:opacity-100" />
                  </Link>
                ))}
              </div>
            )}

            <div className="mt-1.5 border-t border-[#211715]/10 pt-1.5">
              <Link
                href="/treks"
                onClick={() => setOpenMenu(null)}
                className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[13.5px] font-semibold text-[#A8432E] hover:bg-[#A8432E]/10 transition-colors"
              >
                <span>All Trekking Routes</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </Link>
            </div>
          </div>
        </div>
      );
    }

    if (key === "activities") {
      return (
        <div className="glass-sunset w-[268px] rounded-2xl !bg-[#F4E9E0]/97 p-2 shadow-[0_22px_48px_-14px_rgba(33,23,21,0.3)]">
          <div className="space-y-0.5 max-h-[65vh] overflow-y-auto">
            {activeCategories.map((cat) => (
              <Link
                key={cat.id}
                href={`/destinations/category/${encodeURIComponent(cat.slug)}`}
                onClick={() => setOpenMenu(null)}
                className="group/item flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[14px] font-medium text-[#211715] hover:bg-white/85 hover:text-[#A8432E] transition-colors"
              >
                <span className="truncate">{cat.name}</span>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-45 group-hover/item:opacity-100 group-hover/item:translate-x-0.5 transition-all" />
              </Link>
            ))}

            <div className="mt-1.5 border-t border-[#211715]/10 pt-1.5">
              <Link
                href="/destinations"
                onClick={() => setOpenMenu(null)}
                className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[13.5px] font-semibold text-[#A8432E] hover:bg-[#A8432E]/10 transition-colors"
              >
                <span>Explore All Expeditions</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </Link>
            </div>
          </div>
        </div>
      );
    }

    if (key === "company") {
      return (
        <div className="glass-sunset w-[256px] rounded-2xl !bg-[#F4E9E0]/97 p-2 shadow-[0_22px_48px_-14px_rgba(33,23,21,0.3)]">
          <div className="space-y-0.5 max-h-[65vh] overflow-y-auto">
            {companyLinks.map((sub) => (
              <Link
                key={sub.href}
                href={sub.href}
                onClick={() => setOpenMenu(null)}
                className="group/item flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[14px] font-medium text-[#211715] hover:bg-white/85 hover:text-[#A8432E] transition-colors"
              >
                <span className="truncate">{sub.label}</span>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-45 group-hover/item:opacity-100 group-hover/item:translate-x-0.5 transition-all" />
              </Link>
            ))}
          </div>
        </div>
      );
    }

    // travel-info
    return (
      <div className="glass-sunset w-[264px] rounded-2xl !bg-[#F4E9E0]/97 p-2 shadow-[0_22px_48px_-14px_rgba(33,23,21,0.3)]">
        <div className="space-y-0.5 max-h-[65vh] overflow-y-auto">
          {travelInfoLinks.map((sub) => (
            <Link
              key={sub.href}
              href={sub.href}
              onClick={() => setOpenMenu(null)}
              className="group/item flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[14px] font-medium text-[#211715] hover:bg-white/85 hover:text-[#A8432E] transition-colors"
            >
              <span className="truncate">{sub.label}</span>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-45 group-hover/item:opacity-100 group-hover/item:translate-x-0.5 transition-all" />
            </Link>
          ))}
          <div className="mt-1.5 border-t border-[#211715]/10 pt-1.5">
            <Link
              href="/travel-info"
              onClick={() => setOpenMenu(null)}
              className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[13.5px] font-semibold text-[#A8432E] hover:bg-[#A8432E]/10 transition-colors"
            >
              <span>All Travel Info Guides</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <header
        aria-hidden={isHeaderHidden}
        className={`pointer-events-none fixed inset-x-0 top-0 z-50 px-3 sm:px-5 pt-3 transition-all duration-300 ${
          isHeaderHidden
            ? "-translate-y-[120%] opacity-0 invisible"
            : "translate-y-0 opacity-100 visible"
        }`}
      >
        <div className="mx-auto flex h-[52px] w-full max-w-[1520px] items-center justify-between gap-2.5 min-[1360px]:gap-3 min-[1540px]:grid min-[1540px]:grid-cols-[minmax(200px,0.92fr)_auto_minmax(220px,1.08fr)]">
          {/* Brand Logo — Placed cleanly outside on the left (never overlaps pill) */}
          <Link
            href="/"
            tabIndex={isHeaderHidden ? -1 : undefined}
            className={`${isHeaderHidden ? "pointer-events-none" : "pointer-events-auto"} flex items-center gap-1.5 min-[1360px]:gap-2 transition-colors shrink-0 min-[1540px]:justify-self-start ${
              isOverDarkHero
                ? "text-[#FFF8F2] hover:text-[#E8A07A] drop-shadow-[0_1px_10px_rgba(33,23,21,0.5)]"
                : "text-[#211715] hover:text-[#A8432E] drop-shadow-[0_1px_6px_rgba(244,233,224,0.9)]"
            }`}
          >
            {hasUploadedLogo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={homepageConfig.brandLogoUrl!}
                alt={brandName}
                className="h-6.5 w-auto object-contain"
              />
            ) : (
              <svg
                viewBox="0 0 28 20"
                className={`h-4 w-6 min-[1360px]:h-4.5 min-[1360px]:w-6.5 shrink-0 ${
                  isOverDarkHero ? "text-[#E8A07A]" : "text-[#A8432E]"
                }`}
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2 18L10.5 4.5L15.5 12L19 7.5L26 18H2Z"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinejoin="round"
                />
              </svg>
            )}
            <span className="font-display text-[14.5px] min-[1360px]:text-[15.5px] font-bold tracking-[-0.02em] whitespace-nowrap">
              {brandName}
            </span>
          </Link>

          {/* Centered Floating Liquid Glass Header Pill */}
          <div
            ref={pillRef}
            className={`${isHeaderHidden ? "pointer-events-none" : "pointer-events-auto"} glass-sunset flex h-[52px] items-center justify-between gap-1.5 min-[1360px]:gap-2.5 rounded-full px-2.5 min-[1360px]:px-3.5 transition-all duration-300 shrink-0 lg:mx-auto min-[1540px]:mx-0 min-[1540px]:justify-self-center ${
              condensed
                ? "!bg-[rgba(255,248,242,0.88)] shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_14px_34px_-12px_rgba(45,24,18,0.2)]"
                : ""
            }`}
          >
            {/* Desktop Navigation with Sliding Liquid Glass Bubble */}
            <nav
              aria-label="Primary"
              onMouseLeave={() => {
                setHoveredIdx(null);
                scheduleDropdownClose();
              }}
              className="relative hidden lg:flex items-center gap-0 min-[1360px]:gap-0.5 rounded-full p-0.5"
            >
              <span
                aria-hidden="true"
                data-header-glass-bubble
                className="pointer-events-none absolute top-0.5 bottom-0.5 rounded-full bg-white/68 border border-white/85 shadow-[inset_0_1px_1px_rgba(255,255,255,0.92),0_4px_14px_rgba(33,23,21,0.08)] backdrop-blur-md transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  left: `${bubble.left}px`,
                  width: `${bubble.width}px`,
                  opacity: bubble.opacity,
                }}
              />

              {navItems.map((item, idx) => {
                const isHighlighted = targetIdx === idx;
                const baseItemClass = `relative z-10 inline-flex items-center gap-0.5 min-[1360px]:gap-1 whitespace-nowrap rounded-full px-1.5 min-[1360px]:px-2 py-1.5 text-[12px] min-[1360px]:text-[13px] font-semibold uppercase tracking-[0.015em] min-[1360px]:tracking-[0.025em] transition-colors duration-200 cursor-pointer ${
                  isHighlighted
                    ? "text-[#211715]"
                    : "text-[#4A3C37] hover:text-[#211715]"
                }`;

                if (item.dropdown) {
                  const isOpen = openMenu === item.dropdown;
                  return (
                    <div
                      key={item.id}
                      ref={(el) => {
                        itemRefs.current[idx] = el;
                      }}
                      className="relative"
                      onMouseEnter={() => {
                        cancelScheduledClose();
                        setHoveredIdx(idx);
                        setOpenMenu(item.dropdown!);
                      }}
                      onMouseLeave={scheduleDropdownClose}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-haspopup="menu"
                        onClick={() => {
                          cancelScheduledClose();
                          setOpenMenu((prev) =>
                            prev === item.dropdown ? null : item.dropdown!
                          );
                        }}
                        className={baseItemClass}
                      >
                        <span>{item.label}</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 shrink-0 opacity-75 transition-transform duration-200 ${
                            isOpen ? "rotate-180 text-[#A8432E]" : ""
                          }`}
                        />
                      </button>

                      {isOpen &&
                        (item.dropdown === "company" ||
                          item.dropdown === "travel-info") && (
                          <div
                            role="menu"
                            onMouseEnter={cancelScheduledClose}
                            onMouseLeave={scheduleDropdownClose}
                            className="absolute left-0 top-full z-[70] pt-3"
                          >
                            {renderDropdownPanel(item.dropdown)}
                          </div>
                        )}
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.id}
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    href={item.href || "/"}
                    onMouseEnter={() => {
                      cancelScheduledClose();
                      setHoveredIdx(idx);
                      setOpenMenu((prev) =>
                        prev === "lang" || prev === "currency" ? prev : null
                      );
                    }}
                    onClick={() => setOpenMenu(null)}
                    className={baseItemClass}
                  >
                    <span>{item.label}</span>
                    {item.isCompare && compareSlugs.length > 0 && (
                      <span
                        data-compare-count-badge
                        className="tabular-meta inline-flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-[#A8432E] px-1 text-[11px] font-bold leading-none text-[#FFF8F2]"
                      >
                        {compareSlugs.length}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Right Utility Cluster: Language + Currency + Mobile Menu (-1px refined sizing) */}
            <div className="flex items-center gap-1.5 shrink-0">
              {/* Language Selector Pill */}
              {showLanguageSelector && (
                <div className="relative hidden md:inline-flex">
                  <button
                    type="button"
                    aria-haspopup="menu"
                    aria-expanded={openMenu === "lang"}
                    aria-label="Select language"
                    data-header-language-trigger
                    onClick={() =>
                      setOpenMenu((prev) => (prev === "lang" ? null : "lang"))
                    }
                    className="inline-flex h-8 items-center gap-1 rounded-full border border-white/80 bg-white/60 px-2 min-[1360px]:px-2.5 text-[11.5px] min-[1360px]:text-[12px] font-semibold tracking-[0.02em] text-[#211715] hover:bg-white/90 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <CountryFlag
                      countryCode={activeLangMeta.countryCode}
                      className="h-3 w-4.5"
                      title={activeLangMeta.label}
                    />
                    <span>{activeLangMeta.short}</span>
                    <ChevronDown
                      className={`h-3 w-3 opacity-70 transition-transform duration-150 ${
                        openMenu === "lang" ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {openMenu === "lang" && (
                    <div
                      role="menu"
                      aria-label="Allowed languages"
                      data-header-language-menu
                      className="glass-sunset absolute right-0 top-full z-[70] mt-2.5 w-56 rounded-2xl !bg-[#F4E9E0]/97 p-1.5 shadow-[0_20px_48px_-14px_rgba(33,23,21,0.28)]"
                    >
                      {localizationConfig.enabledLanguages.map((code) => {
                        const meta = getLanguageMeta(code);
                        const isSelected = language === code;
                        return (
                          <button
                            key={code}
                            type="button"
                            role="menuitemradio"
                            aria-checked={isSelected}
                            onClick={() => {
                              setLanguage(code);
                              setOpenMenu(null);
                            }}
                            className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-[13.5px] transition-colors cursor-pointer ${
                              isSelected
                                ? "bg-[#A8432E]/12 font-semibold text-[#A8432E]"
                                : "font-medium text-[#4A3C37] hover:bg-white/80 hover:text-[#211715]"
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <CountryFlag
                                countryCode={meta.countryCode}
                                className="h-3.5 w-5"
                              />
                              <span className="truncate">
                                {meta.nativeLabel}
                              </span>
                            </span>
                            <span className="flex items-center gap-1 shrink-0">
                              <span className="text-[11px] font-semibold uppercase tracking-wide opacity-65">
                                {meta.short}
                              </span>
                              {isSelected && (
                                <Check className="h-3.5 w-3.5 text-[#A8432E]" />
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Currency Selector Pill */}
              {showCurrencySelector && (
                <div className="relative hidden md:inline-flex">
                  <button
                    type="button"
                    aria-haspopup="menu"
                    aria-expanded={openMenu === "currency"}
                    aria-label="Select currency"
                    data-header-currency-trigger
                    onClick={() =>
                      setOpenMenu((prev) =>
                        prev === "currency" ? null : "currency"
                      )
                    }
                    className="tabular-meta inline-flex h-8 items-center gap-1 rounded-full border border-white/80 bg-white/60 px-2 min-[1360px]:px-2.5 text-[11.5px] min-[1360px]:text-[12px] font-semibold tracking-[0.02em] text-[#211715] hover:bg-white/90 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {activeCurrencyMeta.symbol !== activeCurrencyMeta.code && (
                      <span className="text-[#A8432E]">
                        {activeCurrencyMeta.symbol}
                      </span>
                    )}
                    <span>{activeCurrencyMeta.code}</span>
                    <ChevronDown
                      className={`h-3 w-3 opacity-70 transition-transform duration-150 ${
                        openMenu === "currency" ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {openMenu === "currency" && (
                    <div
                      role="menu"
                      aria-label="Allowed currencies"
                      data-header-currency-menu
                      className="glass-sunset absolute right-0 top-full z-[70] mt-2.5 w-56 rounded-2xl !bg-[#F4E9E0]/97 p-1.5 shadow-[0_20px_48px_-14px_rgba(33,23,21,0.28)]"
                    >
                      {currencyConfig.enabledCurrencies.map((code) => {
                        const meta = getCurrencyMeta(code);
                        const isSelected = currency === code;
                        return (
                          <button
                            key={code}
                            type="button"
                            role="menuitemradio"
                            aria-checked={isSelected}
                            onClick={() => {
                              setCurrency(code);
                              setOpenMenu(null);
                            }}
                            className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-[13.5px] transition-colors cursor-pointer ${
                              isSelected
                                ? "bg-[#A8432E]/12 font-semibold text-[#A8432E]"
                                : "font-medium text-[#4A3C37] hover:bg-white/80 hover:text-[#211715]"
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <CountryFlag
                                countryCode={meta.countryCode}
                                className="h-3.5 w-5"
                              />
                              <span className="font-semibold">{meta.code}</span>
                              <span className="truncate text-[12px] opacity-70">
                                {meta.name}
                              </span>
                            </span>
                            <span className="flex items-center gap-1 shrink-0">
                              <span className="tabular-meta text-[12px] font-semibold">
                                {meta.symbol}
                              </span>
                              {isSelected && (
                                <Check className="h-3.5 w-3.5 text-[#A8432E]" />
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                aria-expanded={mobileOpen}
                aria-label="Toggle navigation menu"
                className="inline-flex lg:hidden h-8 w-8 items-center justify-center rounded-full border border-white/80 bg-white/60 text-[#211715] hover:bg-white/90 transition-colors cursor-pointer"
              >
                {mobileOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Menu className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Right balance track to nudge the floating pill slightly left toward visual center without touching the logo */}
          <div
            aria-hidden="true"
            className="hidden lg:block lg:w-[44px] min-[1360px]:w-[84px] min-[1540px]:w-auto shrink-0"
          />
        </div>

        {/* Centered 3-Column Liquid Glass Mega Menu Card on Hover over TREKKING REGIONS / ACTIVITIES */}
        {!isHeaderHidden && (openMenu === "regions" || openMenu === "activities") && (
          <div
            ref={megaMenuRef}
            onMouseEnter={cancelScheduledClose}
            onMouseLeave={scheduleDropdownClose}
            className="pointer-events-auto hidden lg:block fixed left-1/2 top-[64px] -translate-x-1/2 z-[65] pt-2.5"
          >
            <GlassMegaMenu
              activeMenu={openMenu}
              navTrips={navTrips}
              taxonomy={taxonomy}
              onClose={() => setOpenMenu(null)}
            />
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 overflow-y-auto bg-[#F4E9E0]/97 backdrop-blur-xl lg:hidden flex flex-col justify-between gap-6 px-6 pt-24 pb-8 text-[#211715]"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <nav className="flex flex-col gap-0.5">
            {navItems.map((item) => {
              if (item.dropdown) {
                const expanded = mobileExpanded === item.dropdown;
                const subLinks =
                  item.dropdown === "regions"
                    ? [
                        ...activeRegions.map((r) => ({
                          label: r.name,
                          href: `/destinations/region/${encodeURIComponent(r.slug)}`,
                        })),
                        { label: "All Trekking Routes", href: "/treks" },
                      ]
                    : item.dropdown === "activities"
                      ? activeCategories.map((c) => ({
                          label: c.name,
                          href: `/destinations/category/${encodeURIComponent(c.slug)}`,
                        }))
                      : item.dropdown === "company"
                        ? companyLinks
                        : travelInfoLinks;

                return (
                  <div
                    key={item.id}
                    className="border-b border-[#211715]/10 py-2.5"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setMobileExpanded((prev) =>
                          prev === item.dropdown ? null : item.dropdown!
                        )
                      }
                      className="flex w-full items-center justify-between py-1 font-display text-xl font-bold uppercase tracking-[-0.01em] text-[#211715] cursor-pointer"
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`h-5 w-5 text-[#A8432E] transition-transform ${
                          expanded ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {expanded && subLinks.length > 0 && (
                      <div className="mt-2 flex flex-col gap-1 pl-3 pb-1">
                        {subLinks.map((sub) => (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            className="py-1.5 text-[15px] font-medium text-[#4A3C37] hover:text-[#A8432E]"
                          >
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              const active =
                pathname === item.href ||
                (item.href &&
                  item.href !== "/" &&
                  pathname?.startsWith(`${item.href}/`));

              return (
                <Link
                  key={item.id}
                  href={item.href || "/"}
                  className={`flex items-center justify-between border-b border-[#211715]/10 py-3.5 font-display text-xl font-bold uppercase tracking-[-0.01em] transition-colors ${
                    active ? "text-[#A8432E]" : "text-[#211715]"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.isCompare && compareSlugs.length > 0 && (
                    <span className="tabular-meta rounded-full bg-[#A8432E] px-2.5 py-0.5 text-xs font-semibold text-[#FFF8F2]">
                      {compareSlugs.length}
                    </span>
                  )}
                </Link>
              );
            })}

            <Link
              href="/account"
              className="border-b border-[#211715]/10 py-3.5 font-display text-lg font-bold text-[#4A3C37]"
            >
              {t("nav.account", "Traveler Portal")}
            </Link>
          </nav>

          <div className="space-y-4">
            {/* Mobile Language Picker (SVG Flags, Admin-enabled only) */}
            {showLanguageSelector && (
              <div className="space-y-2">
                <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#78655E]">
                  Language
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {localizationConfig.enabledLanguages.map((code) => {
                    const meta = getLanguageMeta(code);
                    const active = language === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setLanguage(code)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer ${
                          active
                            ? "border-[#A8432E] bg-[#A8432E] text-[#FFF8F2]"
                            : "border-white/85 bg-white/65 text-[#4A3C37]"
                        }`}
                      >
                        <CountryFlag
                          countryCode={meta.countryCode}
                          className="h-3.5 w-5"
                        />
                        <span>{meta.nativeLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Mobile Currency Picker (Admin-enabled only) */}
            {showCurrencySelector && (
              <div className="space-y-2">
                <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#78655E]">
                  Currency
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {currencyConfig.enabledCurrencies.map((code) => {
                    const meta = getCurrencyMeta(code);
                    const active = currency === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setCurrency(code)}
                        className={`tabular-meta inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer ${
                          active
                            ? "border-[#A8432E] bg-[#A8432E] text-[#FFF8F2]"
                            : "border-white/85 bg-white/65 text-[#4A3C37]"
                        }`}
                      >
                        {meta.symbol !== meta.code && (
                          <span>{meta.symbol}</span>
                        )}
                        <span>{meta.code}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
