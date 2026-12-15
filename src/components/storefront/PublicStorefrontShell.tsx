"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import type {
  CompanyNavItemDTO,
  DestinationTaxonomyDTO,
  HomepageConfigDTO,
  NavTripDTO,
  SiteSettingDTO,
  TravelInfoNavItemDTO,
} from "@/lib/types";
import type { LocalizationConfigDTO } from "@/lib/localization";
import type { CurrencyConfigDTO } from "@/lib/currency";
import StorefrontPreferencesProvider from "@/components/redesign/StorefrontPreferencesProvider";
import SmoothScrollProvider from "./SmoothScrollProvider";
import StorefrontHeader from "./StorefrontHeader";
import DawnFooter from "./DawnFooter";

export default function PublicStorefrontShell({
  homepageConfig,
  settings,
  localizationConfig,
  currencyConfig,
  initialRates,
  taxonomy,
  navTrips,
  companyNavItems,
  travelInfoNavItems,
  children,
}: {
  homepageConfig: HomepageConfigDTO;
  settings: SiteSettingDTO;
  localizationConfig: LocalizationConfigDTO;
  currencyConfig: CurrencyConfigDTO;
  initialRates: Record<string, number>;
  taxonomy: DestinationTaxonomyDTO;
  navTrips: NavTripDTO[];
  companyNavItems: CompanyNavItemDTO[];
  travelInfoNavItems: TravelInfoNavItemDTO[];
  children: ReactNode;
}) {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return <>{children}</>;
  }

  return (
    <StorefrontPreferencesProvider
      localizationConfig={localizationConfig}
      currencyConfig={currencyConfig}
      initialRates={initialRates}
      usdExchangeRate={settings.usdExchangeRate}
    >
      <div className="storefront-shell min-h-screen flex flex-col relative bg-[#ECF0EB] text-[#15201B]">
        <div className="storefront-film-grain" aria-hidden="true" />
        <SmoothScrollProvider>
          <StorefrontHeader
            homepageConfig={homepageConfig}
            settings={settings}
            taxonomy={taxonomy}
            navTrips={navTrips}
            companyNavItems={companyNavItems}
            travelInfoNavItems={travelInfoNavItems}
          />
          <main className="relative z-[1] w-full flex-1">{children}</main>
          <DawnFooter homepageConfig={homepageConfig} settings={settings} />
        </SmoothScrollProvider>
      </div>
    </StorefrontPreferencesProvider>
  );
}
