# Storefront Design System — Progressive Himalayan Alpenglow & Liquid Glass

> Bold human typography (`DM Sans` + `Inter`), progressive Himalayan alpenglow-to-dusk tonal rhythm, volumetric mountain motion, and Apple-grade Liquid Glass refraction.

---

## 1. Dynamic Brand Identity Rule
- **Never hardcode brand names** in storefront headers, footers, section headings, or fallback copy.
- Always resolve the active brand name dynamically from `HomepageConfig.brandShortName` or `SiteSetting.siteName` (`"Nepal Society Treks"` fallback only when DB row is absent).
- Ignore legacy `HomepageConfig.primaryColor`, `HomepageConfig.accentColor`, and prayer-flag styling overrides on the public storefront.

---

## 2. Human Typography (`next/font/google`)
Loaded in `src/app/layout.tsx` and mapped via Tailwind CSS v4 `@theme inline` in `src/app/globals.css`. No serif fonts, no monospace styles, no robotic `01 /`, `02 /` numeric prefixes, and no literal decorative labels.

| Role | Font Family | CSS Variable | Rules |
| :--- | :--- | :--- | :--- |
| Headings, Hero, Cards & Stats | `DM Sans` (`600`, `700`, `800`) | `--font-display` ← `--font-dm-sans` | Hero: `font-bold tracking-[-0.035em] leading-[1.02]`; Sections: `font-bold tracking-[-0.03em] leading-[1.08]`; Cards/Stats: `font-bold tracking-[-0.02em]` |
| Nav, Body, Forms & Metadata | `Inter` (`400`, `500`, `600`) | `--font-sans` ← `--font-inter` | `font-variant-numeric: tabular-nums` on altitude, days, and prices |
| Section Eyebrows | `Inter` (`600`) | `--font-sans` | `11px`, `uppercase`, `tracking-[0.10em]`, `#A8432E` on light / `#E8A07A` on dusk |

---

## 3. Progressive Himalayan Alpenglow Palette

| Band / Role | Value | Usage |
| :--- | :--- | :--- |
| Hero → About Us | `#F4E9E0` + top coral wash `rgba(223,155,130,0.28)` | Warm Alpenglow Ivory melting out of hero clouds |
| Explore by Category | `#ECDDD2` + subtle amber-rose orbs | Dusty Sunset Sand refracting behind Liquid Glass cards |
| Why Travel With Us | `#EFE2D8` | Warm Sunlit Clay |
| Luxury Trips (Dusk Band) | `linear-gradient(180deg, #2B1817 0%, #1E1315 100%)` | Deep Reddish Alpenglow Dusk with burnt-crimson radial backlighting |
| Field Notes + Reviews & Book Now | `#F3EAE2` | Warm Sunlit Stone |
| Goodwill | `#EADAD0` | Soft Sunset Clay |
| Dawn Footer | `#1C1315` | Deep Mountain Dusk with crimson-amber horizon glow |
| Light Surface Inks | `#211715` / `#4A3C37` / `#78655E` | Deep Espresso Ink / Body / Muted Metadata |
| Light Accent / CTA | `#A8432E` (hover `#8C3422`) | Burnt Crimson Terracotta |
| Dusk Surface Inks & Accent | `#F5EDE4` / `#CBB9B0` / `#E8A07A` | Warm Ivory / Muted / Warm Alpenglow Coral |

### Admin Isolation Rule
- Public storefront styles are scoped under `.storefront-shell` while `/admin/**` keeps its existing `AdminLayout` (`bg-[#f8fafc] font-sans text-[#1c1917]`) and `AdminShell` styles completely isolated.

---

## 4. Apple / iPhone Liquid Glass Surfaces
- **`.glass-sunset`**:
  - `background: rgba(255, 248, 242, 0.56); backdrop-filter: blur(22px) saturate(180%); border: 1px solid rgba(255, 255, 255, 0.72); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.85), 0 12px 32px -12px rgba(45, 24, 18, 0.12);`
- **`.glass-dusk`**:
  - `background: rgba(255, 244, 238, 0.09); backdrop-filter: blur(22px) saturate(165%); border: 1px solid rgba(255, 255, 255, 0.16); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 16px 36px -12px rgba(0, 0, 0, 0.35);`
- **Sliding Liquid Glass Hover Bubble**: Shared translucent iOS-style pill (`bg-white/65 border-white/85`) tracking `offsetLeft` / `offsetWidth` across navigation links, Category Tabs, and Reviews Tab Switcher (`cubic-bezier(0.22, 1, 0.36, 1)`).
- **`<GlassCard>` Pointer Sheen**: Tracks `(x, y)` on desktop hover for a subtle specular highlight (`radial-gradient(240px circle at var(--mx) var(--my), rgba(255,255,255,0.42), transparent 65%)`) and gentle `-translate-y-1` lift (`prefers-reduced-motion` compliant).

---

## 5. Hero & Mountain Body Motion
- **Hero Scroll Choreography**: Single pinned GSAP ScrollTrigger (`end: "+=90%"`, `scrub: 1`, Lenis via `gsap.ticker`) crossfading late-afternoon sky (`#5B799E → #9BB3C9 → #E6D9CC`) to reddish-amber sunset (`#3E394F → #A95C4C → #EA9A6E → #F4E9E0`), descending a naturally sized sun (`110–155px`) diagonally from open upper-center sky (`top: 15%, left: 46%`) until ~40% tucks behind `mountain-foreground.png` in coral-amber (`#F48C56`), with soft-light alpenglow, gliding birds, and dual feathered volumetric clouds (`52s` & `68s` drift).
- **Mountain Body Polish**: Whisper-thin (`6–8%`) SVG topographic contours with `0.15x` parallax, 2-layer reddish-brown SVG mountain ridge transitions (`#4A2622` + `#2B1817` / `#1C1315`), atmospheric `scale(1.06 → 1.0)` photo settle, glowing `#E88A60` hover elevation ridge + live summit altitude pill on trip cards, and smart-contrast `AltitudeMeter` hidden during the hero.
