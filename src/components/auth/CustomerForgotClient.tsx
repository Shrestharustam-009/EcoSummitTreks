"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, MailCheck } from "lucide-react";
import { authFetch } from "@/lib/auth/client";
import TurnstileWidget from "@/components/auth/TurnstileWidget";

export default function CustomerForgotClient() {
  const [email, setEmail] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileSiteKey, setTurnstileSiteKey] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sentMessage, setSentMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { turnstileSiteKey?: string | null } | null) => {
        if (d) setTurnstileSiteKey(d.turnstileSiteKey ?? null);
      })
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await authFetch("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({
          email,
          turnstileToken: turnstileToken || undefined,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setError(json.error || "Unable to submit request.");
        return;
      }
      setSentMessage(
        json.message ||
          "If a verified traveler account matches that email, reset instructions have been sent."
      );
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (sentMessage) {
    return (
      <div className="space-y-4 text-center py-4">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-600/15 border border-emerald-600/30 text-emerald-800">
          <MailCheck className="h-6 w-6" />
        </div>
        <p className="text-sm text-[#211715] font-medium leading-relaxed">
          {sentMessage}
        </p>
        <p className="text-[11px] text-[#78655E]">
          (In local development without SMTP, check the server console for the
          reset link.)
        </p>
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A8432E] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Sign In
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
          htmlFor="forgot-cust-email"
          className="block text-[11px] font-semibold uppercase tracking-[0.09em] text-[#4A3C37]"
        >
          Registered Email Address
        </label>
        <input
          id="forgot-cust-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-xl border border-white/85 bg-white/65 px-4 py-2.5 text-sm text-[#211715] placeholder:text-[#78655E] focus:border-[#A8432E] focus:bg-white/95 focus:outline-none"
        />
      </div>

      <TurnstileWidget
        siteKey={turnstileSiteKey}
        theme="light"
        onToken={setTurnstileToken}
      />

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-full bg-[#A8432E] hover:bg-[#8C3422] px-5 py-3 text-sm font-semibold text-[#FFF8F2] transition-colors disabled:opacity-60 cursor-pointer shadow-sm"
      >
        {submitting ? "Sending..." : "Send Reset Instructions"}
      </button>
    </form>
  );
}
