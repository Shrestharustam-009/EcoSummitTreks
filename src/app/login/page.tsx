import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import CustomerAuthShell from "@/components/auth/CustomerAuthShell";
import CustomerLoginClient from "@/components/auth/CustomerLoginClient";

export const metadata: Metadata = {
  title: "Traveler Sign In",
  robots: { index: false, follow: false },
};

export default function CustomerLoginPage() {
  return (
    <CustomerAuthShell
      eyebrow="Traveler Portal"
      title="Welcome Back"
      subtitle="Access your Himalayan expedition bookings, inquiries, and travel documents."
      footer={
        <span>
          New traveler?{" "}
          <Link
            href="/signup"
            className="text-[#A8432E] font-semibold hover:underline"
          >
            Create your account →
          </Link>
        </span>
      }
    >
      <Suspense
        fallback={
          <div className="py-10 text-center text-xs font-medium text-[#78655E]">
            Loading sign-in form...
          </div>
        }
      >
        <CustomerLoginClient />
      </Suspense>
    </CustomerAuthShell>
  );
}
