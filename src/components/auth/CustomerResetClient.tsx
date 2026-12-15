"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { authFetch } from "@/lib/auth/client";
import { evaluatePasswordStrength } from "@/lib/auth/validation";

export default function CustomerResetClient() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const strength = evaluatePasswordStrength(password);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Passphrases do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await authFetch("/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, password }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || "Unable to reset passphrase.");
        return;
      }
      setDone(true);
    } catch {
      setError("Network error while resetting passphrase.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!token) {
    return (
      <div className="space-y-4 text-center py-4">
        <p className="text-sm font-medium text-rose-800">
          Missing or invalid password reset token.
        </p>
        <Link
          href="/forgot-password"
          className="inline-block text-xs font-semibold text-[#A8432E] hover:underline"
        >
          Request a New Reset Link
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="space-y-4 text-center py-4">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-600/15 border border-emerald-600/30 text-emerald-800">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h2 className="font-display text-2xl font-bold text-[#211715]">
          Passphrase Updated
        </h2>
        <p className="text-xs text-[#4A3C37] leading-relaxed">
          All previous sessions have been signed out. You can now sign in with
          your new passphrase.
        </p>
        <Link
          href="/login"
          className="inline-block rounded-full bg-[#A8432E] hover:bg-[#8C3422] px-6 py-2.5 text-xs font-semibold text-[#FFF8F2] transition-colors"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-800">
          {error}
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="cust-reset-pass"
          className="block text-[11px] font-semibold uppercase tracking-[0.09em] text-[#4A3C37]"
        >
          New Passphrase (12+ characters)
        </label>
        <input
          id="cust-reset-pass"
          type="password"
          required
          minLength={12}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-xl border border-white/85 bg-white/65 px-4 py-2.5 text-sm text-[#211715] focus:border-[#A8432E] focus:bg-white/95 focus:outline-none"
        />
        <p className="text-[11px] text-[#78655E]">{strength.label}</p>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="cust-reset-confirm"
          className="block text-[11px] font-semibold uppercase tracking-[0.09em] text-[#4A3C37]"
        >
          Confirm New Passphrase
        </label>
        <input
          id="cust-reset-confirm"
          type="password"
          required
          minLength={12}
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="w-full rounded-xl border border-white/85 bg-white/65 px-4 py-2.5 text-sm text-[#211715] focus:border-[#A8432E] focus:bg-white/95 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting || !strength.meetsMinLength}
        className="w-full rounded-full bg-[#A8432E] hover:bg-[#8C3422] px-5 py-3 text-sm font-semibold text-[#FFF8F2] transition-colors disabled:opacity-60 cursor-pointer shadow-sm"
      >
        {submitting ? "Updating..." : "Save New Passphrase"}
      </button>
    </form>
  );
}
