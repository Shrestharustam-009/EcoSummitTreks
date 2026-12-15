import type { Metadata } from "next";
import { Suspense } from "react";
import { DM_Sans, Inter } from "next/font/google";
import "./globals.css";
import RouteLoadingIndicator from "@/components/RouteLoadingIndicator";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { JsonLd } from "@/components/seo/JsonLd";
import PublicStorefrontShell from "@/components/storefront/PublicStorefrontShell";
import { DEFAULT_CURRENCY_CONFIG } from "@/lib/currency";
import { getInitialCurrencyRates } from "@/lib/currency-server";
import { DEFAULT_LOCALIZATION_CONFIG } from "@/lib/localization";
import {
  getDestinationTaxonomy,
  getHomepageConfig,
  getNavTrips,
  getSiteSettings,
  getVisibleCompanyNavPages,
  getVisibleTravelInfoNavPages,
} from "@/lib/data";
import {
  absoluteUrl,
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
  getSiteUrl,
} from "@/lib/seo";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const siteUrl = getSiteUrl();
  const ogImage = absoluteUrl(settings.defaultOgImage);

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: settings.defaultMetaTitle,
      template: `%s | ${settings.siteName}`,
    },
    description: settings.defaultMetaDescription,
    keywords: [
      settings.siteName,
      "Himalayan trekking",
      "Nepal expeditions",
      "Everest Base Camp Trek",
      "Manaslu Circuit",
      "Langtang Valley",
    ],
    openGraph: {
      type: "website",
      siteName: settings.siteName,
      title: settings.defaultMetaTitle,
      description: settings.defaultMetaDescription,
      url: siteUrl,
      images: [
        { url: ogImage, width: 1200, height: 630, alt: settings.siteName },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: settings.defaultMetaTitle,
      description: settings.defaultMetaDescription,
      images: [ogImage],
    },
    verification: {
      ...(settings.googleSiteVerification
        ? { google: settings.googleSiteVerification }
        : {}),
      ...(settings.bingSiteVerification
        ? { other: { "msvalidate.01": settings.bingSiteVerification } }
        : {}),
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [
    settings,
    homepageConfig,
    taxonomy,
    navTrips,
    companyNavItems,
    travelInfoNavItems,
  ] = await Promise.all([
    getSiteSettings(),
    getHomepageConfig(),
    getDestinationTaxonomy(),
    getNavTrips(),
    getVisibleCompanyNavPages(),
    getVisibleTravelInfoNavPages(),
  ]);

  const localizationConfig =
    settings.localizationConfig ?? DEFAULT_LOCALIZATION_CONFIG;
  const currencyConfig = settings.currencyConfig ?? DEFAULT_CURRENCY_CONFIG;
  const initialRates = await getInitialCurrencyRates(currencyConfig);

  return (
    <html
      lang={localizationConfig.defaultLanguage}
      data-scroll-behavior="smooth"
      className={`${dmSans.variable} ${inter.variable} scroll-smooth`}
    >
      <body className="min-h-screen flex flex-col bg-[#ECF0EB] font-sans text-[#15201B] antialiased selection:bg-[#2D634E] selection:text-[#F1F5F2]">
        <JsonLd data={buildOrganizationJsonLd(settings)} />
        <JsonLd data={buildWebSiteJsonLd(settings)} />
        <Suspense fallback={null}>
          <GoogleAnalytics
            gaMeasurementId={settings.gaMeasurementId}
            gtmContainerId={settings.gtmContainerId}
            facebookPixelId={settings.facebookPixelId}
          />
        </Suspense>
        <Suspense fallback={null}>
          <RouteLoadingIndicator />
        </Suspense>
        <Suspense fallback={null}>
          <PublicStorefrontShell
            homepageConfig={homepageConfig}
            settings={settings}
            localizationConfig={localizationConfig}
            currencyConfig={currencyConfig}
            initialRates={initialRates}
            taxonomy={taxonomy}
            navTrips={navTrips}
            companyNavItems={companyNavItems}
            travelInfoNavItems={travelInfoNavItems}
          >
            {children}
          </PublicStorefrontShell>
        </Suspense>
      </body>
    </html>
  );
}
