"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Loader2,
  LogIn,
  PenLine,
  Star,
  UserPlus,
  X,
} from "lucide-react";
import { authFetch } from "@/lib/auth/client";

interface CustomerInfo {
  fullName: string;
  email: string;
  country?: string | null;
}

export function WriteReviewModal({
  open,
  onClose,
  tripSlug,
  tripName,
}: {
  open: boolean;
  onClose: () => void;
  tripSlug: string;
  tripName: string;
}) {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [customer, setCustomer] = useState<CustomerInfo | null>(null);

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState("");
  const [authorCountry, setAuthorCountry] = useState("");
  const [tripDate, setTripDate] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setCheckingAuth(true);
    setError(null);

    fetch("/api/auth/me", { credentials: "same-origin" })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (data?.authenticated && data?.customer) {
          setCustomer(data.customer);
          if (data.customer.country) {
            setAuthorCountry((prev) => prev || data.customer.country);
          }
        } else {
          setCustomer(null);
        }
      })
      .catch(() => {
        if (active) setCustomer(null);
      })
      .finally(() => {
        if (active) setCheckingAuth(false);
      });

    return () => {
      active = false;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const returnPath = encodeURIComponent(`/destinations/${tripSlug}#reviews`);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (comment.trim().length < 10) {
      setError("Please write at least 10 characters about your trek experience.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await authFetch("/api/reviews", {
        method: "POST",
        body: JSON.stringify({
          tripSlug,
          rating,
          title: title.trim() || null,
          authorCountry: authorCountry.trim() || null,
          tripDate: tripDate || null,
          comment: comment.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setError(data?.error || "Could not submit your review.");
      } else {
        setSubmittedMsg(
          data.message ||
            "Thank you! Your review has been sent to our Kathmandu team for approval."
        );
        setTitle("");
        setComment("");
        setTripDate("");
      }
    } catch {
      setError("Network error while submitting your review.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center bg-[#111C18]/70 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="write-review-modal-title"
    >
      <div
        className="relative w-full max-w-lg rounded-3xl border border-white/75 bg-[#ECF0EB]/95 backdrop-blur-2xl shadow-2xl overflow-hidden text-[#15201B]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#15201B]/10 bg-white/45 px-6 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
              Share Your Experience
            </p>
            <h3
              id="write-review-modal-title"
              className="font-display text-xl font-bold tracking-[-0.02em] text-[#15201B] mt-0.5"
            >
              Write a Traveller Review
            </h3>
            <p className="text-xs text-[#62746A] mt-0.5 line-clamp-1">
              {tripName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close review modal"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/80 bg-white/70 text-[#3A4A42] hover:text-[#15201B] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {checkingAuth ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-[#62746A]">
              <Loader2 className="h-4 w-4 animate-spin text-[#2D634E]" />
              <span>Checking account status…</span>
            </div>
          ) : submittedMsg ? (
            <div className="py-4 text-center space-y-4">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-500/15 text-emerald-800 border border-emerald-500/30">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div className="space-y-1.5">
                <h4 className="font-display text-lg font-bold text-[#15201B]">
                  Review Submitted for Approval
                </h4>
                <p className="text-sm text-[#3A4A42] leading-relaxed max-w-sm mx-auto">
                  {submittedMsg}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSubmittedMsg(null);
                  onClose();
                }}
                className="inline-flex items-center justify-center rounded-full bg-[#2D634E] hover:bg-[#214D3C] px-6 py-2.5 text-sm font-semibold text-[#F7FAF7] transition-colors cursor-pointer"
              >
                Back to Trip Page
              </button>
            </div>
          ) : !customer ? (
            <div className="py-2 text-center space-y-4">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#2D634E]/12 text-[#2D634E]">
                <PenLine className="h-5 w-5" />
              </div>
              <div className="space-y-1.5">
                <h4 className="font-display text-lg font-bold text-[#15201B]">
                  Sign in required to write a review
                </h4>
                <p className="text-sm text-[#3A4A42] leading-relaxed max-w-sm mx-auto">
                  To keep feedback authentic, only signed-in travellers can
                  submit ratings and comments. New reviews go live once approved
                  by our Kathmandu team.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <Link
                  href={`/login?next=${returnPath}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#2D634E] hover:bg-[#214D3C] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#F7FAF7] transition-colors"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Sign In to Review</span>
                </Link>
                <Link
                  href={`/signup?next=${returnPath}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/70 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#15201B] hover:border-[#2D634E]/45 hover:text-[#2D634E] transition-colors"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>Create Account</span>
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center justify-between rounded-2xl border border-white/80 bg-white/55 px-4 py-2.5 text-xs">
                <span className="text-[#3A4A42]">
                  Posting as{" "}
                  <strong className="font-semibold text-[#15201B]">
                    {customer.fullName}
                  </strong>
                </span>
                <span className="text-[11px] font-semibold text-emerald-800">
                  Verified Account
                </span>
              </div>

              {/* Star Rating */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.09em] text-[#62746A] mb-1.5">
                  Your Rating *
                </label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = star <= (hoverRating || rating);
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        aria-label={`Rate ${star} out of 5`}
                        className="p-1 cursor-pointer transition-transform hover:scale-110"
                      >
                        <Star
                          className={`h-6 w-6 ${
                            active
                              ? "fill-[#D97A3E] text-[#D97A3E]"
                              : "text-[#15201B]/20"
                          }`}
                        />
                      </button>
                    );
                  })}
                  <span className="tabular-meta ml-2 text-xs font-semibold text-[#3A4A42]">
                    {rating} / 5
                  </span>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.09em] text-[#62746A] mb-1">
                    Review Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Incredible Sherpa team"
                    maxLength={160}
                    className="w-full rounded-xl border border-white/80 bg-white/65 px-3.5 py-2.5 text-sm text-[#15201B] placeholder:text-[#62746A]/70 focus:border-[#2D634E] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.09em] text-[#62746A] mb-1">
                    Your Country
                  </label>
                  <input
                    type="text"
                    value={authorCountry}
                    onChange={(e) => setAuthorCountry(e.target.value)}
                    placeholder="e.g. France, UK, USA"
                    maxLength={80}
                    className="w-full rounded-xl border border-white/80 bg-white/65 px-3.5 py-2.5 text-sm text-[#15201B] placeholder:text-[#62746A]/70 focus:border-[#2D634E] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.09em] text-[#62746A] mb-1">
                  Trek Date (Optional)
                </label>
                <input
                  type="date"
                  value={tripDate}
                  onChange={(e) => setTripDate(e.target.value)}
                  className="w-full rounded-xl border border-white/80 bg-white/65 px-3.5 py-2.5 text-sm text-[#15201B] focus:border-[#2D634E] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.09em] text-[#62746A] mb-1">
                  Your Review *
                </label>
                <textarea
                  rows={4}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share how your guides, lodges, acclimatization pace, and mountain views were..."
                  maxLength={3000}
                  className="w-full rounded-xl border border-white/80 bg-white/65 px-3.5 py-2.5 text-sm text-[#15201B] placeholder:text-[#62746A]/70 leading-relaxed focus:border-[#2D634E] focus:outline-none"
                />
              </div>

              {error && (
                <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-800">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-white/80 bg-white/65 px-4 py-2 text-xs sm:text-sm font-medium text-[#3A4A42] hover:text-[#15201B] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#2D634E] hover:bg-[#214D3C] px-5 py-2 text-xs sm:text-sm font-semibold text-[#F7FAF7] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Submit Review</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
