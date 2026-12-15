"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, MailWarning } from "lucide-react";
import { authFetch } from "@/lib/auth/client";

export default function VerifyEmailClient() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const attemptedTokenRef = useRef<string>("");

  const [result, setResult] = useState<{
    token: string;
    status: "verified" | "error";
    message: string;
  } | null>(null);
  const [resendEmail, setResendEmail] = useState("");
  const [resendMsg, setResendMsg] = useState("");
  const [resending, setResending] = useState(false);

  const state: "verifying" | "verified" | "error" | "missing" = !token
    ? "missing"
    : result && result.token === token
      ? result.status
      : "verifying";
  const message = result && result.token === token ? result.message : "";

  useEffect(() => {
    if (!token) return;
    if (attemptedTokenRef.current === token) return;
    attemptedTokenRef.current = token;

    authFetch("/api/auth/verify-email", {
      method: "POST",
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const json = (await res.json()) as {
          ok: boolean;
          message?: string;
          error?: string;
        };
        if (res.ok && json.ok) {
          setResult({
            token,
            status: "verified",
            message: json.message || "Email verified! You can now sign in.",
          });
        } else {
          setResult({
            token,
            status: "error",
            message: json.error || "Verification link is invalid or expired.",
          });
        }
      })
      .catch(() => {
        setResult({
          token,
          status: "error",
          message: "Unable to verify right now. Please try again.",
        });
      });
  }, [token]);

  async function handleResend(e: React.FormEvent) {
    e.preventDefault();
    setResending(true);
    setResendMsg("");
    try {
      const res = await authFetch("/api/auth/resend-verification", {
        method: "POST",
        body: JSON.stringify({ email: resendEmail }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
        error?: string;
      };
      setResendMsg(
        json.ok
          ? json.message || "If eligible, a verification link was sent."
          : json.error || "Unable to send verification link."
      );
    } catch {
      setResendMsg("Network error. Please try again.");
    } finally {
      setResending(false);
    }
  }

  if (state === "verifying") {
    return (
      <div className="py-10 text-center text-xs font-medium text-[#78655E]">
        Confirming verification token...
      </div>
    );
  }

  if (state === "verified") {
    return (
      <div className="space-y-4 text-center py-4">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-600/15 border border-emerald-600/30 text-emerald-800">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h2 className="font-display text-2xl font-bold text-[#211715]">
          Account Activated
        </h2>
        <p className="text-xs text-[#4A3C37] leading-relaxed">{message}</p>
        <Link
          href="/login"
          className="inline-block rounded-full bg-[#A8432E] hover:bg-[#8C3422] px-6 py-2.5 text-xs font-semibold text-[#FFF8F2] transition-colors"
        >
          Sign In to Your Account
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="text-center space-y-2.5">
        <div className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-amber-600/15 border border-amber-600/30 text-amber-800">
          <MailWarning className="h-5 w-5" />
        </div>
        <p className="text-xs text-[#4A3C37] leading-relaxed">
          {state === "error"
            ? message
            : "Paste the verification link from your email, or request a fresh verification email below."}
        </p>
      </div>

      <form
        onSubmit={handleResend}
        className="space-y-3 pt-4 border-t border-[#211715]/10"
      >
        <input
          type="email"
          required
          placeholder="Your registration email"
          value={resendEmail}
          onChange={(e) => setResendEmail(e.target.value)}
          className="w-full rounded-xl border border-white/85 bg-white/65 px-4 py-2.5 text-sm text-[#211715] placeholder:text-[#78655E] focus:border-[#A8432E] focus:bg-white/95 focus:outline-none"
        />
        <button
          type="submit"
          disabled={resending}
          className="w-full rounded-full bg-[#A8432E] hover:bg-[#8C3422] px-4 py-2.5 text-xs font-semibold text-[#FFF8F2] transition-colors disabled:opacity-60 cursor-pointer"
        >
          {resending ? "Sending..." : "Send Fresh Verification Email"}
        </button>
        {resendMsg && (
          <p className="text-xs font-medium text-[#A8432E] text-center">
            {resendMsg}
          </p>
        )}
      </form>
    </div>
  );
}
