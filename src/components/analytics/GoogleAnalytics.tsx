"use client";

import Script from "next/script";
import { useEffect } from "react";
import { useReportWebVitals } from "next/web-vitals";
import { captureUtmParams, trackEvent } from "@/lib/analytics";

interface GoogleAnalyticsProps {
  gaMeasurementId?: string | null;
  gtmContainerId?: string | null;
  facebookPixelId?: string | null;
}

export function GoogleAnalytics({
  gaMeasurementId,
  gtmContainerId,
  facebookPixelId,
}: GoogleAnalyticsProps) {
  const gaId =
    gaMeasurementId?.trim() ||
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() ||
    "";
  const gtmId =
    gtmContainerId?.trim() || process.env.NEXT_PUBLIC_GTM_ID?.trim() || "";
  const fbPixelId =
    facebookPixelId?.trim().replace(/[^0-9]/g, "") ||
    process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID?.trim().replace(/[^0-9]/g, "") ||
    "";

  useEffect(() => {
    captureUtmParams();
  }, []);

  useReportWebVitals((metric) => {
    if (!gaId && !gtmId) return;
    trackEvent(metric.name, {
      value: Math.round(
        metric.name === "CLS" ? metric.value * 1000 : metric.value
      ),
      event_category: "Web Vitals",
      event_label: metric.id,
      non_interaction: true,
    });
  });

  if (!gaId && !gtmId && !fbPixelId) return null;

  return (
    <>
      {gtmId && (
        <Script
          id="gtm-script"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${gtmId.replace(/[^A-Za-z0-9_-]/g, "")}');`,
          }}
        />
      )}

      {gaId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`}
            strategy="afterInteractive"
          />
          <Script
            id="ga4-init"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments);}
window.gtag=gtag;
gtag('js',new Date());
gtag('config','${gaId.replace(/[^A-Za-z0-9_-]/g, "")}',{send_page_view:true});`,
            }}
          />
        </>
      )}

      {fbPixelId && (
        <Script
          id="fb-pixel-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init','${fbPixelId}');fbq('track','PageView');`,
          }}
        />
      )}
    </>
  );
}
