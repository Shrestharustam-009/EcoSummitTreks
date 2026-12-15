"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { KeyRound, LogOut } from "lucide-react";
import { authFetch } from "@/lib/auth/client";

export default function CustomerMfaVerifyClient({ email }: { email: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "";

  const [code, setCode] = useState("");
  const [useBackupCode, setUseBackupCode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await authFetch("/api/auth/mfa/verify", {
        method: "POST",
        body: JSON.stringify({
          code,
          useBackupCode,
          next: nextPath || undefined,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        redirectTo?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setError(json.error || "Invalid verification code");
        return;
      }
      window.dispatchEvent(new Event("bha-auth-changed"));
      router.push(json.redirectTo || "/account");
      router.refresh();
    } catch {
      setError("Network error while verifying code.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    await authFetch("/api/auth/logout", { method: "POST" });
    window.dispatchEvent(new Event("bha-auth-changed"));
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="space-y-5">
      <p className="text-xs text-[#4A3C37] text-center">
        Signing in as{" "}
        <span className="text-[#211715] font-semibold">{email}</span>
      </p>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-800">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="cust-mfa-code"
            className="block text-[11px] font-semibold uppercase tracking-[0.09em] text-[#4A3C37]"
          >
            {useBackupCode
              ? "One-Time Recovery Code"
              : "6-Digit Authenticator Code"}
          </label>
          <input
            id="cust-mfa-code"
            type="text"
            inputMode={useBackupCode ? "text" : "numeric"}
            autoComplete="one-time-code"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={useBackupCode ? "XXXX-XXXX-XXXX" : "000000"}
            className="tabular-meta w-full rounded-xl border border-white/85 bg-white/70 px-4 py-3 text-center text-lg font-bold tracking-[0.28em] text-[#211715] placeholder:text-[#78655E]/45 focus:border-[#A8432E] focus:bg-white/95 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-[#A8432E] hover:bg-[#8C3422] px-5 py-3 text-sm font-semibold text-[#FFF8F2] transition-colors disabled:opacity-60 cursor-pointer shadow-sm"
        >
          {submitting ? "Verifying..." : "Verify & Continue"}
        </button>
      </form>

      <div className="flex items-center justify-between pt-4 border-t border-[#211715]/10 text-xs">
        <button
          type="button"
          onClick={() => {
            setUseBackupCode((v) => !v);
            setCode("");
            setError("");
          }}
          className="inline-flex items-center gap-1.5 font-semibold text-[#A8432E] hover:underline cursor-pointer"
        >
          <KeyRound className="h-3.5 w-3.5" />
          {useBackupCode ? "Use 6-digit app code" : "Use backup code"}
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1 font-medium text-[#78655E] hover:text-[#211715] cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );
}
