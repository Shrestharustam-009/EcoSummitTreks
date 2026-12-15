import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth/guards";
import { getSiteSettings } from "@/lib/data";
import { DEFAULT_LOCALIZATION_CONFIG } from "@/lib/localization";
import { DEFAULT_CURRENCY_CONFIG } from "@/lib/currency";
import AdminSettingsClient from "@/components/admin/AdminSettingsClient";

async function AdminSettingsGate() {
  const auth = await requireAdmin({ permission: "seo:write" });
  const settings = await getSiteSettings();

  return (
    <AdminSettingsClient
      admin={{
        id: auth.admin.id,
        email: auth.admin.email,
        name: auth.admin.name,
        role: auth.admin.role,
      }}
      permissions={auth.permissions}
      initialLocalizationConfig={
        settings.localizationConfig ?? DEFAULT_LOCALIZATION_CONFIG
      }
      initialCurrencyConfig={settings.currencyConfig ?? DEFAULT_CURRENCY_CONFIG}
    />
  );
}

export default function AdminSettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] font-sans text-sm font-medium text-[#104b87]">
          Loading Languages &amp; Currency settings...
        </div>
      }
    >
      <AdminSettingsGate />
    </Suspense>
  );
}
