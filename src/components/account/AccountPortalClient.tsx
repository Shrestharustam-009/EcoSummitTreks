"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarCheck,
  Check,
  Copy,
  Download,
  KeyRound,
  Laptop,
  LogOut,
  MessageSquare,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  User,
} from "lucide-react";
import { authFetch } from "@/lib/auth/client";
import { evaluatePasswordStrength } from "@/lib/auth/validation";
import TopographicContours from "@/components/redesign/TopographicContours";
import GlassCard from "@/components/storefront/GlassCard";
import SlidingGlassTabs from "@/components/storefront/SlidingGlassTabs";

export interface AccountCustomerDTO {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  whatsapp: string | null;
  country: string | null;
  nationality: string | null;
  mfaEnabled: boolean;
  hasPassword: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface AccountBookingDTO {
  id: string;
  reference: string;
  tripSlug: string;
  tripName: string;
  departureDate: string | null;
  isCustomDate: boolean;
  travellers: number;
  pricePerPerson: number;
  totalAmount: number;
  currency: string;
  status: string;
  paymentStatus: string;
  specialNotes: string | null;
  createdAt: string;
}

export interface AccountInquiryDTO {
  id: string;
  reference: string;
  type: string;
  status: string;
  interest: string | null;
  routeName: string | null;
  preferredDate: string | null;
  groupSize: number | null;
  budget: string | null;
  message: string | null;
  createdAt: string;
}

export interface AccountSessionDTO {
  id: string;
  deviceLabel: string | null;
  ipAddress: string | null;
  mfaVerified: boolean;
  lastActivityAt: string;
  createdAt: string;
  expiresAt: string;
  isCurrent: boolean;
}

type TabId =
  | "bookings"
  | "inquiries"
  | "profile"
  | "security"
  | "sessions"
  | "privacy";

function fmtUtcDate(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function AccountPortalClient({
  initialCustomer,
  initialBookings,
  initialInquiries,
  initialSessions,
}: {
  initialCustomer: AccountCustomerDTO;
  initialBookings: AccountBookingDTO[];
  initialInquiries: AccountInquiryDTO[];
  initialSessions: AccountSessionDTO[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("bookings");
  const [customer, setCustomer] = useState(initialCustomer);
  const [sessions, setSessions] = useState(initialSessions);

  // Profile state
  const [fullName, setFullName] = useState(customer.fullName);
  const [phone, setPhone] = useState(customer.phone || "");
  const [whatsapp, setWhatsapp] = useState(customer.whatsapp || "");
  const [country, setCountry] = useState(customer.country || "");
  const [nationality, setNationality] = useState(customer.nationality || "");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwdSaving, setPwdSaving] = useState(false);
  const [pwdMsg, setPwdMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const strength = evaluatePasswordStrength(newPassword);

  // MFA state
  const [mfaSetupQr, setMfaSetupQr] = useState("");
  const [mfaManualKey, setMfaManualKey] = useState("");
  const [mfaConfirmCode, setMfaConfirmCode] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null);
  const [copiedBackup, setCopiedBackup] = useState(false);
  const [disableMfaPassword, setDisableMfaPassword] = useState("");
  const [mfaBusy, setMfaBusy] = useState(false);
  const [mfaMsg, setMfaMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Privacy Delete state
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  async function handleLogout() {
    await authFetch("/api/auth/logout", { method: "POST" });
    window.dispatchEvent(new Event("bha-auth-changed"));
    router.push("/login");
    router.refresh();
  }

  async function handleLogoutAll() {
    await authFetch("/api/auth/logout-all", { method: "POST" });
    window.dispatchEvent(new Event("bha-auth-changed"));
    router.push("/login");
    router.refresh();
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileMsg(null);
    setProfileSaving(true);
    try {
      const res = await authFetch("/api/account/profile", {
        method: "PATCH",
        body: JSON.stringify({
          fullName,
          phone: phone || null,
          whatsapp: whatsapp || null,
          country: country || null,
          nationality: nationality || null,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        customer?: AccountCustomerDTO;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.customer) {
        setProfileMsg({
          type: "err",
          text: json.error || "Unable to update profile.",
        });
        return;
      }
      setCustomer(json.customer);
      window.dispatchEvent(new Event("bha-auth-changed"));
      setProfileMsg({ type: "ok", text: "Profile details updated." });
    } catch {
      setProfileMsg({ type: "err", text: "Network error updating profile." });
    } finally {
      setProfileSaving(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwdMsg(null);
    if (newPassword !== confirmPassword) {
      setPwdMsg({ type: "err", text: "Passphrases do not match." });
      return;
    }
    setPwdSaving(true);
    try {
      const res = await authFetch("/api/auth/change-password", {
        method: "POST",
        body: JSON.stringify({
          ...(customer.hasPassword ? { currentPassword } : {}),
          newPassword,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setPwdMsg({
          type: "err",
          text: json.error || "Unable to update passphrase.",
        });
        return;
      }
      setCustomer((prev) => ({ ...prev, hasPassword: true }));
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPwdMsg({
        type: "ok",
        text: json.message || "Passphrase updated cleanly.",
      });
      router.refresh();
    } catch {
      setPwdMsg({ type: "err", text: "Network error updating passphrase." });
    } finally {
      setPwdSaving(false);
    }
  }

  async function handleStartMfaSetup() {
    setMfaMsg(null);
    setMfaBusy(true);
    try {
      const res = await authFetch("/api/auth/mfa/setup", { method: "POST" });
      const json = (await res.json()) as {
        ok: boolean;
        qrDataUrl?: string;
        manualKey?: string;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.qrDataUrl) {
        setMfaMsg({
          type: "err",
          text: json.error || "Unable to initialize MFA setup.",
        });
        return;
      }
      setMfaSetupQr(json.qrDataUrl);
      setMfaManualKey(json.manualKey || "");
      setBackupCodes(null);
    } catch {
      setMfaMsg({ type: "err", text: "Network error initializing MFA." });
    } finally {
      setMfaBusy(false);
    }
  }

  async function handleConfirmMfa(e: React.FormEvent) {
    e.preventDefault();
    setMfaMsg(null);
    setMfaBusy(true);
    try {
      const res = await authFetch("/api/auth/mfa/confirm", {
        method: "POST",
        body: JSON.stringify({ code: mfaConfirmCode.replace(/\s+/g, "") }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        backupCodes?: string[];
        error?: string;
      };
      if (!res.ok || !json.ok || !json.backupCodes) {
        setMfaMsg({
          type: "err",
          text: json.error || "Invalid 6-digit code.",
        });
        return;
      }
      setCustomer((prev) => ({ ...prev, mfaEnabled: true }));
      setMfaSetupQr("");
      setMfaManualKey("");
      setMfaConfirmCode("");
      setBackupCodes(json.backupCodes);
      setMfaMsg({
        type: "ok",
        text: "Two-factor authentication is now enabled. Save your recovery codes below.",
      });
    } catch {
      setMfaMsg({ type: "err", text: "Network error confirming MFA." });
    } finally {
      setMfaBusy(false);
    }
  }

  async function handleDisableMfa(e: React.FormEvent) {
    e.preventDefault();
    setMfaMsg(null);
    setMfaBusy(true);
    try {
      const res = await authFetch("/api/auth/mfa/disable", {
        method: "POST",
        body: JSON.stringify({
          ...(customer.hasPassword ? { password: disableMfaPassword } : {}),
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setMfaMsg({ type: "err", text: json.error || "Unable to disable MFA." });
        return;
      }
      setCustomer((prev) => ({ ...prev, mfaEnabled: false }));
      setDisableMfaPassword("");
      setBackupCodes(null);
      setMfaMsg({
        type: "ok",
        text: json.message || "Two-factor authentication disabled.",
      });
    } catch {
      setMfaMsg({ type: "err", text: "Network error disabling MFA." });
    } finally {
      setMfaBusy(false);
    }
  }

  async function handleRevokeSession(id: string) {
    const res = await authFetch(`/api/auth/sessions/${id}`, {
      method: "DELETE",
    });
    const json = (await res.json()) as {
      ok: boolean;
      revokedCurrent?: boolean;
    };
    if (res.ok && json.ok) {
      if (json.revokedCurrent) {
        window.dispatchEvent(new Event("bha-auth-changed"));
        router.push("/login");
        router.refresh();
      } else {
        setSessions((prev) => prev.filter((s) => s.id !== id));
      }
    }
  }

  async function handleDeleteAccount(e: React.FormEvent) {
    e.preventDefault();
    setDeleteError("");
    setDeleting(true);
    try {
      const res = await authFetch("/api/account/delete", {
        method: "POST",
        body: JSON.stringify({
          ...(customer.hasPassword ? { password: deletePassword } : {}),
          confirmationText: deleteConfirmText,
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setDeleteError(json.error || "Unable to delete account.");
        return;
      }
      window.dispatchEvent(new Event("bha-auth-changed"));
      router.push("/");
      router.refresh();
    } catch {
      setDeleteError("Network error deleting account.");
    } finally {
      setDeleting(false);
    }
  }

  const tabItems = [
    {
      id: "bookings",
      label: "My Bookings",
      icon: <CalendarCheck className="h-3.5 w-3.5" />,
      count: initialBookings.length,
    },
    {
      id: "inquiries",
      label: "My Inquiries",
      icon: <MessageSquare className="h-3.5 w-3.5" />,
      count: initialInquiries.length,
    },
    {
      id: "profile",
      label: "Profile",
      icon: <User className="h-3.5 w-3.5" />,
    },
    {
      id: "security",
      label: "Security & MFA",
      icon: <ShieldCheck className="h-3.5 w-3.5" />,
    },
    {
      id: "sessions",
      label: "Sessions",
      icon: <Laptop className="h-3.5 w-3.5" />,
      count: sessions.length,
    },
    {
      id: "privacy",
      label: "Privacy & Data",
      icon: <ShieldAlert className="h-3.5 w-3.5" />,
    },
  ];

  const inputClass =
    "w-full rounded-xl border border-white/85 bg-white/65 px-4 py-2.5 text-sm text-[#211715] placeholder:text-[#78655E] focus:border-[#A8432E] focus:bg-white/95 focus:outline-none transition-colors";

  return (
    <section className="relative min-h-screen overflow-x-clip bg-[#F4E9E0] text-[#211715] pt-28 md:pt-32 pb-20">
      <TopographicContours corners={["bottom-left", "top-right"]} />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[10%] h-[420px] w-[420px] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(232, 160, 122, 0.28) 0%, rgba(232, 160, 122, 0) 70%)",
        }}
      />

      <div className="relative z-10 max-w-[1160px] mx-auto px-6 lg:px-10 space-y-8">
        {/* Top Traveler Banner */}
        <GlassCard
          variant="sunset"
          hoverLift={false}
          className="rounded-3xl p-6 sm:p-8"
        >
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#A8432E]">
                Traveler Account Portal
              </p>
              <h1 className="font-display text-3xl sm:text-[34px] font-bold tracking-[-0.03em] text-[#211715]">
                Namaste, {customer.fullName}
              </h1>
              <p className="text-xs text-[#4A3C37] flex flex-wrap items-center gap-2">
                <span>{customer.email}</span>
                <span>·</span>
                {customer.mfaEnabled ? (
                  <span className="inline-flex items-center rounded-full bg-emerald-600/12 border border-emerald-600/25 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                    MFA Active
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-full bg-amber-600/12 border border-amber-600/25 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                    MFA Optional
                  </span>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/destinations"
                className="rounded-full bg-[#A8432E] hover:bg-[#8C3422] px-5 py-2.5 text-xs font-semibold text-[#FFF8F2] transition-colors shadow-xs"
              >
                Explore Trips
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/85 bg-white/65 hover:bg-white px-4 py-2.5 text-xs font-semibold text-[#211715] transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5 text-[#A8432E]" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </GlassCard>

        {/* Sliding Liquid Glass Tab Switcher */}
        <SlidingGlassTabs
          ariaLabel="Account sections"
          items={tabItems}
          activeId={tab}
          onChange={(id) => setTab(id as TabId)}
        />

        {/* Tab Content */}
        {tab === "bookings" && (
          <div className="space-y-4">
            {initialBookings.length === 0 ? (
              <GlassCard
                variant="sunset"
                hoverLift={false}
                className="rounded-3xl p-10 text-center"
              >
                <div className="relative z-10 space-y-3">
                  <p className="font-display text-xl font-bold text-[#211715]">
                    No bookings yet
                  </p>
                  <p className="text-sm text-[#4A3C37] max-w-md mx-auto leading-relaxed">
                    When you reserve a fixed departure or private expedition
                    using{" "}
                    <strong className="text-[#211715]">{customer.email}</strong>
                    , it appears here automatically.
                  </p>
                  <Link
                    href="/destinations"
                    className="mt-1 inline-block rounded-full bg-[#A8432E] hover:bg-[#8C3422] px-6 py-2.5 text-xs font-semibold text-[#FFF8F2] transition-colors"
                  >
                    Browse Expeditions
                  </Link>
                </div>
              </GlassCard>
            ) : (
              <div className="grid gap-4">
                {initialBookings.map((b) => (
                  <GlassCard
                    key={b.id}
                    variant="sunset"
                    hoverLift={false}
                    className="rounded-2xl p-6"
                  >
                    <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="tabular-meta text-xs font-bold text-[#A8432E]">
                            {b.reference}
                          </span>
                          <span className="rounded-full bg-[#A8432E]/12 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#A8432E]">
                            {b.status}
                          </span>
                          <span className="rounded-full border border-white/85 bg-white/65 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#4A3C37]">
                            Payment: {b.paymentStatus}
                          </span>
                        </div>
                        <Link
                          href={`/destinations/${b.tripSlug}`}
                          className="block font-display text-xl font-bold text-[#211715] hover:text-[#A8432E] transition-colors"
                        >
                          {b.tripName}
                        </Link>
                        <p className="tabular-meta text-xs text-[#78655E]">
                          {b.departureDate
                            ? `Departure: ${fmtUtcDate(b.departureDate)}`
                            : "Flexible / Custom Date"}{" "}
                          · {b.travellers}{" "}
                          {b.travellers === 1 ? "traveller" : "travellers"}
                        </p>
                      </div>

                      <div className="sm:text-right">
                        <p className="font-display tabular-meta text-lg font-bold text-[#211715]">
                          {b.currency} {b.totalAmount.toLocaleString("en-US")}
                        </p>
                        <p className="tabular-meta text-[11px] text-[#78655E]">
                          Requested {fmtUtcDate(b.createdAt)}
                        </p>
                      </div>
                    </div>
                  </GlassCard>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "inquiries" && (
          <div className="space-y-4">
            {initialInquiries.length === 0 ? (
              <GlassCard
                variant="sunset"
                hoverLift={false}
                className="rounded-3xl p-10 text-center"
              >
                <div className="relative z-10 space-y-3">
                  <p className="font-display text-xl font-bold text-[#211715]">
                    No inquiries logged
                  </p>
                  <p className="text-sm text-[#4A3C37]">
                    Custom route quotes and enquiries linked to your email
                    appear here.
                  </p>
                  <Link
                    href="/contact"
                    className="mt-1 inline-block rounded-full bg-[#A8432E] hover:bg-[#8C3422] px-6 py-2.5 text-xs font-semibold text-[#FFF8F2] transition-colors"
                  >
                    Request Custom Quote
                  </Link>
                </div>
              </GlassCard>
            ) : (
              <div className="grid gap-4">
                {initialInquiries.map((inq) => (
                  <GlassCard
                    key={inq.id}
                    variant="sunset"
                    hoverLift={false}
                    className="rounded-2xl p-6"
                  >
                    <div className="relative z-10 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="tabular-meta text-xs font-bold text-[#A8432E]">
                            {inq.reference}
                          </span>
                          <span className="rounded-full bg-[#A8432E]/12 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#A8432E]">
                            {inq.status}
                          </span>
                        </div>
                        <span className="tabular-meta text-xs text-[#78655E]">
                          {fmtUtcDate(inq.createdAt)}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#211715]">
                        {inq.routeName || inq.interest || inq.type}
                      </h3>
                      {inq.message && (
                        <p className="text-xs text-[#4A3C37] leading-relaxed">
                          {inq.message}
                        </p>
                      )}
                    </div>
                  </GlassCard>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "profile" && (
          <GlassCard
            variant="sunset"
            hoverLift={false}
            className="max-w-xl rounded-3xl p-6 sm:p-8"
          >
            <form
              onSubmit={handleSaveProfile}
              className="relative z-10 space-y-4"
            >
              <h2 className="font-display text-2xl font-bold text-[#211715]">
                Traveler Profile
              </h2>
              {profileMsg && (
                <div
                  className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
                    profileMsg.type === "ok"
                      ? "border-emerald-600/30 bg-emerald-600/10 text-emerald-900"
                      : "border-rose-500/30 bg-rose-500/10 text-rose-800"
                  }`}
                >
                  {profileMsg.text}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold uppercase tracking-[0.09em] text-[#78655E]">
                  Email (Verified)
                </label>
                <input
                  type="email"
                  disabled
                  value={customer.email}
                  className="w-full rounded-xl border border-[#211715]/10 bg-white/35 px-4 py-2.5 text-sm text-[#78655E] cursor-not-allowed"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="prof-name"
                  className="block text-[11px] font-semibold uppercase tracking-[0.09em] text-[#4A3C37]"
                >
                  Full Name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="prof-phone"
                    className="block text-[11px] font-semibold uppercase tracking-[0.09em] text-[#4A3C37]"
                  >
                    Phone
                  </label>
                  <input
                    id="prof-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="prof-whatsapp"
                    className="block text-[11px] font-semibold uppercase tracking-[0.09em] text-[#4A3C37]"
                  >
                    WhatsApp
                  </label>
                  <input
                    id="prof-whatsapp"
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="prof-country"
                    className="block text-[11px] font-semibold uppercase tracking-[0.09em] text-[#4A3C37]"
                  >
                    Country
                  </label>
                  <input
                    id="prof-country"
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="prof-nationality"
                    className="block text-[11px] font-semibold uppercase tracking-[0.09em] text-[#4A3C37]"
                  >
                    Nationality (For Permits)
                  </label>
                  <input
                    id="prof-nationality"
                    type="text"
                    value={nationality}
                    onChange={(e) => setNationality(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={profileSaving}
                className="rounded-full bg-[#A8432E] hover:bg-[#8C3422] px-6 py-2.5 text-xs font-semibold text-[#FFF8F2] transition-colors disabled:opacity-60 cursor-pointer shadow-xs"
              >
                {profileSaving ? "Saving..." : "Save Profile"}
              </button>
            </form>
          </GlassCard>
        )}

        {tab === "security" && (
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Passphrase card */}
            <GlassCard
              variant="sunset"
              hoverLift={false}
              className="rounded-3xl p-6 sm:p-7"
            >
              <form
                onSubmit={handleChangePassword}
                className="relative z-10 space-y-4"
              >
                <div className="flex items-center gap-2 text-[#A8432E]">
                  <KeyRound className="h-4.5 w-4.5" />
                  <h2 className="font-display text-xl font-bold text-[#211715]">
                    {customer.hasPassword
                      ? "Change Passphrase"
                      : "Set a Passphrase"}
                  </h2>
                </div>
                {pwdMsg && (
                  <div
                    className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
                      pwdMsg.type === "ok"
                        ? "border-emerald-600/30 bg-emerald-600/10 text-emerald-900"
                        : "border-rose-500/30 bg-rose-500/10 text-rose-800"
                    }`}
                  >
                    {pwdMsg.text}
                  </div>
                )}

                {customer.hasPassword && (
                  <input
                    type="password"
                    required
                    placeholder="Current passphrase"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className={inputClass}
                  />
                )}
                <input
                  type="password"
                  required
                  minLength={12}
                  placeholder="New passphrase (12+ characters)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={inputClass}
                />
                {newPassword && (
                  <p className="text-[11px] text-[#78655E]">{strength.label}</p>
                )}
                <input
                  type="password"
                  required
                  minLength={12}
                  placeholder="Confirm new passphrase"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={inputClass}
                />
                <button
                  type="submit"
                  disabled={pwdSaving || !strength.meetsMinLength}
                  className="rounded-full bg-[#A8432E] hover:bg-[#8C3422] px-6 py-2.5 text-xs font-semibold text-[#FFF8F2] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {pwdSaving ? "Updating..." : "Update Passphrase"}
                </button>
              </form>
            </GlassCard>

            {/* TOTP MFA card */}
            <GlassCard
              variant="sunset"
              hoverLift={false}
              className="rounded-3xl p-6 sm:p-7"
            >
              <div className="relative z-10 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[#A8432E]">
                    <Shield className="h-4.5 w-4.5" />
                    <h2 className="font-display text-xl font-bold text-[#211715]">
                      Two-Factor Auth (TOTP)
                    </h2>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                      customer.mfaEnabled
                        ? "bg-emerald-600/15 text-emerald-800"
                        : "bg-[#211715]/8 text-[#78655E]"
                    }`}
                  >
                    {customer.mfaEnabled ? "ENABLED" : "OFF"}
                  </span>
                </div>

                {mfaMsg && (
                  <div
                    className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
                      mfaMsg.type === "ok"
                        ? "border-emerald-600/30 bg-emerald-600/10 text-emerald-900"
                        : "border-rose-500/30 bg-rose-500/10 text-rose-800"
                    }`}
                  >
                    {mfaMsg.text}
                  </div>
                )}

                {backupCodes && (
                  <div className="space-y-3 rounded-2xl border border-amber-700/25 bg-amber-100/65 p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-[#211715]">
                        One-Time Recovery Codes
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(backupCodes.join("\n"));
                          setCopiedBackup(true);
                          setTimeout(() => setCopiedBackup(false), 2000);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#A8432E] hover:underline cursor-pointer"
                      >
                        {copiedBackup ? (
                          <>
                            <Check className="h-3.5 w-3.5" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" /> Copy All
                          </>
                        )}
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {backupCodes.map((c) => (
                        <span
                          key={c}
                          className="tabular-meta rounded-lg bg-white/80 border border-white px-2.5 py-1.5 text-center text-xs font-bold text-[#211715]"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {customer.mfaEnabled ? (
                  <form onSubmit={handleDisableMfa} className="space-y-3 pt-1">
                    <p className="text-xs text-[#4A3C37] leading-relaxed">
                      Your account is protected with an authenticator app and
                      one-time backup codes.
                    </p>
                    {customer.hasPassword && (
                      <input
                        type="password"
                        required
                        placeholder="Confirm passphrase to disable MFA"
                        value={disableMfaPassword}
                        onChange={(e) => setDisableMfaPassword(e.target.value)}
                        className={inputClass}
                      />
                    )}
                    <button
                      type="submit"
                      disabled={mfaBusy}
                      className="rounded-full border border-rose-500/35 bg-rose-500/10 px-5 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-500/20 disabled:opacity-60 cursor-pointer"
                    >
                      {mfaBusy ? "Disabling..." : "Disable Two-Factor Auth"}
                    </button>
                  </form>
                ) : mfaSetupQr ? (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      <div className="rounded-2xl bg-white p-2.5 border border-white/85 shadow-xs shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={mfaSetupQr}
                          alt="Authenticator QR code"
                          className="h-36 w-36"
                        />
                      </div>
                      <div className="space-y-2 text-xs text-[#4A3C37]">
                        <p>
                          Scan with your authenticator app, or enter this key:
                        </p>
                        <span className="tabular-meta block break-all rounded-xl bg-white/75 border border-white px-3 py-2 text-xs font-semibold text-[#A8432E]">
                          {mfaManualKey}
                        </span>
                      </div>
                    </div>
                    <form onSubmit={handleConfirmMfa} className="flex gap-2">
                      <input
                        type="text"
                        inputMode="numeric"
                        required
                        maxLength={8}
                        placeholder="6-digit code"
                        value={mfaConfirmCode}
                        onChange={(e) => setMfaConfirmCode(e.target.value)}
                        className="tabular-meta flex-1 rounded-xl border border-white/85 bg-white/70 px-4 py-2 text-sm font-semibold tracking-[0.2em] text-[#211715] focus:border-[#A8432E] focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={mfaBusy}
                        className="rounded-full bg-[#A8432E] hover:bg-[#8C3422] px-5 py-2 text-xs font-semibold text-[#FFF8F2] cursor-pointer"
                      >
                        Verify
                      </button>
                    </form>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-xs text-[#4A3C37] leading-relaxed">
                      Protect your booking records and profile with an
                      authenticator app (Google Authenticator, Authy,
                      1Password).
                    </p>
                    <button
                      type="button"
                      onClick={handleStartMfaSetup}
                      disabled={mfaBusy}
                      className="rounded-full bg-[#A8432E] hover:bg-[#8C3422] px-5 py-2.5 text-xs font-semibold text-[#FFF8F2] transition-colors disabled:opacity-60 cursor-pointer"
                    >
                      {mfaBusy ? "Preparing..." : "Enable Authenticator App"}
                    </button>
                  </div>
                )}
              </div>
            </GlassCard>
          </div>
        )}

        {tab === "sessions" && (
          <GlassCard
            variant="sunset"
            hoverLift={false}
            className="rounded-3xl p-6 sm:p-8"
          >
            <div className="relative z-10 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#211715]">
                    Active Devices
                  </h2>
                  <p className="text-xs text-[#78655E] mt-0.5">
                    Revoke unrecognized browsers or sign out across all devices
                    at once.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLogoutAll}
                  className="rounded-full border border-rose-500/35 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-500/20 cursor-pointer"
                >
                  Log Out of All Devices
                </button>
              </div>

              <div className="divide-y divide-[#211715]/10">
                {sessions.map((s) => (
                  <div
                    key={s.id}
                    className="py-4 flex flex-wrap items-center justify-between gap-4 text-xs"
                  >
                    <div>
                      <p className="text-[#211715] font-semibold">
                        {s.deviceLabel || "Browser Session"}{" "}
                        {s.isCurrent && (
                          <span className="ml-2 rounded-full bg-emerald-600/15 px-2.5 py-0.5 text-[10.5px] font-semibold text-emerald-800">
                            Current
                          </span>
                        )}
                      </p>
                      <p className="tabular-meta text-[#78655E] text-[11.5px] mt-0.5">
                        IP {s.ipAddress || "—"} · Last active{" "}
                        {fmtUtcDate(s.lastActivityAt)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRevokeSession(s.id)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-white/60 px-3.5 py-1.5 text-rose-800 hover:bg-rose-500/15 font-semibold cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Revoke</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </GlassCard>
        )}

        {tab === "privacy" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <GlassCard
              variant="sunset"
              hoverLift={false}
              className="rounded-3xl p-6 sm:p-7"
            >
              <div className="relative z-10 space-y-4">
                <h2 className="font-display text-xl font-bold text-[#211715]">
                  Export Personal Data
                </h2>
                <p className="text-xs text-[#4A3C37] leading-relaxed">
                  Download a complete JSON copy of your traveler profile,
                  bookings, inquiries, and login activity (compliant with
                  Nepal&apos;s Privacy Act 2018 &amp; GDPR data portability).
                </p>
                <a
                  href="/api/account/export"
                  className="inline-flex items-center gap-2 rounded-full border border-[#A8432E]/35 bg-white/75 px-5 py-2.5 text-xs font-semibold text-[#A8432E] hover:bg-[#A8432E] hover:text-[#FFF8F2] transition-colors"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download My Data (.json)</span>
                </a>
              </div>
            </GlassCard>

            <GlassCard
              variant="sunset"
              hoverLift={false}
              className="rounded-3xl border-rose-500/30 p-6 sm:p-7"
            >
              <form
                onSubmit={handleDeleteAccount}
                className="relative z-10 space-y-4"
              >
                <h2 className="font-display text-xl font-bold text-rose-900">
                  Delete &amp; Anonymize Account
                </h2>
                <p className="text-xs text-[#4A3C37] leading-relaxed">
                  This permanently removes your login credentials, revokes all
                  sessions, and anonymizes your personal profile. Financial
                  booking references are retained for statutory compliance
                  without your login access.
                </p>

                {deleteError && (
                  <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-800">
                    {deleteError}
                  </div>
                )}

                {customer.hasPassword && (
                  <input
                    type="password"
                    required
                    placeholder="Enter your passphrase"
                    value={deletePassword}
                    onChange={(e) => setDeletePassword(e.target.value)}
                    className={inputClass}
                  />
                )}

                <input
                  type="text"
                  required
                  placeholder='Type "DELETE" to confirm'
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  className={inputClass}
                />

                <button
                  type="submit"
                  disabled={deleting || deleteConfirmText !== "DELETE"}
                  className="rounded-full bg-rose-700 hover:bg-rose-800 px-6 py-2.5 text-xs font-semibold text-white transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {deleting
                    ? "Deleting Account..."
                    : "Permanently Delete Account"}
                </button>
              </form>
            </GlassCard>
          </div>
        )}
      </div>
    </section>
  );
}
