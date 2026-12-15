"use client";

import { useState, useEffect } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Clock,
  Compass,
  Lock,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import TopographicContours from "@/components/redesign/TopographicContours";
import GlassCard from "@/components/storefront/GlassCard";
import { REDESIGN_MEDIA } from "@/lib/media";
import type { SiteSettingDTO } from "@/lib/types";
import {
  getStoredUtmParams,
  trackGenerateLead,
  trackWhatsAppClick,
} from "@/lib/analytics";

export function ContactClient({
  settings,
  brandName,
}: {
  settings: SiteSettingDTO;
  brandName?: string;
}) {
  const resolvedBrand = (brandName || "").trim() || settings.siteName;
  const [currentTime, setCurrentTime] = useState("");
  const [selectedInterest, setSelectedInterest] = useState("Everest Base Camp");

  const [formState, setFormState] = useState({
    fullName: "",
    email: "",
    phone: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successSubmitted, setSuccessSubmitted] = useState(false);
  const [reference, setReference] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const rawWa =
    settings.bookingWhatsappNumber ||
    settings.whatsappNumber ||
    settings.contactPhone;
  const cleanWhatsapp = rawWa.replace(/[^\d]/g, "") || "9779800000000";
  const whatsappUrl = `https://wa.me/${cleanWhatsapp}`;

  // Live Nepal Time (UTC+5:45)
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const utc = now.getTime() + now.getTimezoneOffset() * 60000;
      const nepalDate = new Date(utc + 3600000 * 5.75);

      let hours = nepalDate.getHours();
      const minutes = String(nepalDate.getMinutes()).padStart(2, "0");
      const ampm = hours >= 12 ? "PM" : "AM";
      hours = hours % 12;
      hours = hours ? hours : 12;
      const hoursStr = String(hours).padStart(2, "0");

      setCurrentTime(`${hoursStr}:${minutes} ${ampm}`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg("");

    try {
      const utm = getStoredUtmParams();
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "GENERAL",
          fullName: formState.fullName.trim(),
          email: formState.email.trim(),
          phone: formState.phone.trim(),
          whatsapp: formState.phone.trim(),
          interest: selectedInterest,
          message: formState.message.trim(),
          sourcePage: "/contact",
          ...utm,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        reference?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setErrorMsg(json.error || "Unable to transmit inquiry right now.");
        return;
      }

      trackGenerateLead({
        leadType: "contact_form",
        interest: selectedInterest,
        sourcePage: "/contact",
      });
      setReference(json.reference || "");
      setSuccessSubmitted(true);
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const interests = [
    "Everest Base Camp",
    "Annapurna Sanctuary",
    "Manaslu Circuit",
    "Langtang Valley",
    "Custom Private Trek",
  ];

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#ECF0EB] text-[#15201B]">
      <TopographicContours corners={["bottom-left", "top-right"]} />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 right-[10%] h-[420px] w-[420px] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(136, 191, 161, 0.28) 0%, rgba(136, 191, 161, 0) 70%)",
        }}
      />

      <div className="relative z-10 w-full max-w-[1160px] mx-auto px-6 lg:px-10 pt-28 md:pt-32 pb-20 space-y-12">
        {/* 1. Hero Header Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
              Kathmandu Field Headquarters · {resolvedBrand}
            </p>
            <h1 className="font-display text-[clamp(2rem,3.8vw,3rem)] font-bold tracking-[-0.03em] leading-[1.08] text-[#15201B]">
              Start a conversation with our Kathmandu office
            </h1>
            <p className="text-[15px] sm:text-[16px] text-[#3A4A42] max-w-2xl leading-[1.68]">
              Reach our guides and planners directly via secure form, phone, or
              WhatsApp. Whether you seek custom logistical permits, private
              alpine guiding, or weather window consultations, you speak
              directly with the team on the ground.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#2D634E] hover:bg-[#214D3C] text-[#F7FAF7] text-sm font-semibold transition-colors shadow-sm"
                href="#inquiry-form"
              >
                <span>Send Enquiry</span>
                <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
              <a
                className="glass-sunset inline-flex items-center gap-2 px-6 py-3 rounded-full text-[#15201B] hover:text-[#2D634E] text-sm font-semibold transition-colors"
                href={whatsappUrl}
                onClick={() => trackWhatsAppClick("contact_hero")}
                rel="noopener noreferrer"
                target="_blank"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0 text-[#25D366]" />
                <span>Instant WhatsApp Chat</span>
              </a>
            </div>
          </div>

          {/* Live Kathmandu Time Card */}
          <div className="lg:col-span-4">
            <GlassCard
              variant="sunset"
              hoverLift={false}
              className="rounded-3xl p-6"
            >
              <div className="relative z-10 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#62746A]">
                    Local Base Time
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/70 border border-white/85 text-[#2D634E] text-[11px] font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2D634E] animate-pulse" />
                    NPT (UTC+5:45)
                  </span>
                </div>
                <div className="space-y-1">
                  <div
                    className="font-display tabular-meta text-3xl font-bold text-[#15201B] tracking-tight"
                    id="live-time"
                  >
                    {currentTime || "09:45 AM"}
                  </div>
                  <p className="text-xs text-[#62746A]">
                    Desk operations active · Direct guide liaison
                  </p>
                </div>
                <div className="pt-3 flex items-center justify-between text-xs border-t border-[#15201B]/10">
                  <span className="font-semibold uppercase tracking-[0.09em] text-[#62746A]">
                    Kathmandu Elevation
                  </span>
                  <span className="font-display tabular-meta text-base font-bold text-[#15201B]">
                    1,400 m
                  </span>
                </div>
              </div>
            </GlassCard>
          </div>
        </div>

        {/* 2. Split Office Details & Secure Inquiry Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-5 space-y-6">
            <GlassCard
              variant="sunset"
              hoverLift={false}
              className="rounded-3xl p-6 sm:p-7"
            >
              <div className="relative z-10 space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-[#15201B]/10">
                  <div className="space-y-0.5">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                      Coordinates
                    </span>
                    <h2 className="font-display text-xl font-bold text-[#15201B]">
                      Direct Office Access
                    </h2>
                  </div>
                  <Compass
                    className="h-6 w-6 shrink-0 text-[#2D634E]"
                    aria-hidden="true"
                  />
                </div>

                <div className="space-y-5">
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-full bg-white/70 border border-white flex items-center justify-center text-[#2D634E] shrink-0 mt-0.5">
                      <MapPin className="h-4.5 w-4.5 shrink-0" />
                    </div>
                    <div className="space-y-0.5 min-w-0">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#62746A] block">
                        Physical Address
                      </span>
                      <p className="font-display text-[15.5px] font-bold text-[#15201B] leading-snug">
                        {settings.officeAddress}
                      </p>
                      <p className="text-xs text-[#3A4A42] break-all">
                        {settings.contactEmail}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-full bg-white/70 border border-white flex items-center justify-center text-[#2D634E] shrink-0 mt-0.5">
                      <Phone className="h-4.5 w-4.5 shrink-0" />
                    </div>
                    <div className="space-y-2 w-full">
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#62746A] block">
                          Telephone Line
                        </span>
                        <a
                          className="font-display tabular-meta text-[15.5px] font-bold text-[#15201B] hover:text-[#2D634E] transition-colors block"
                          href={`tel:${settings.contactPhone.replace(/[^+\d]/g, "")}`}
                        >
                          {settings.contactPhone}
                        </a>
                      </div>
                      <a
                        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/85 bg-white/70 text-[#15201B] text-xs font-semibold hover:bg-[#2D634E] hover:border-[#2D634E] hover:text-[#F7FAF7] transition-colors"
                        href={whatsappUrl}
                        onClick={() => trackWhatsAppClick("contact_sidebar")}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <WhatsAppIcon className="h-3.5 w-3.5 shrink-0 text-[#25D366]" />
                        <span>WhatsApp Direct Connect</span>
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-full bg-white/70 border border-white flex items-center justify-center text-[#2D634E] shrink-0 mt-0.5">
                      <Clock className="h-4.5 w-4.5 shrink-0" />
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#62746A] block">
                        Office Hours
                      </span>
                      <p className="font-display text-[15px] font-bold text-[#15201B] leading-snug">
                        Sunday to Friday · 9:00 AM – 6:00 PM NPT
                      </p>
                      <p className="text-xs text-[#62746A]">
                        Closed Saturday (24/7 WhatsApp support for active treks)
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </GlassCard>

            {/* Outpost Photo Card */}
            <div className="space-y-2.5">
              <div className="w-full h-52 rounded-3xl shadow-sm relative overflow-hidden flex items-end p-5 border border-white/75 bg-[#162620]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={REDESIGN_MEDIA.tripKhumbu}
                  alt="Kathmandu Himalayan Desk"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111C18]/85 via-[#111C18]/25 to-transparent" />
                <div className="relative z-10 flex items-center justify-between w-full">
                  <div className="space-y-0.5 text-[#F1F5F2]">
                    <span className="text-[10.5px] font-semibold uppercase tracking-[0.11em] text-[#88BFA1] block">
                      Field Outpost Location
                    </span>
                    <span className="font-display text-base font-bold">
                      Thamel Operations Office
                    </span>
                  </div>
                  <a
                    className="w-9 h-9 rounded-full bg-white/90 text-[#15201B] flex items-center justify-center hover:scale-105 transition-transform shadow-md"
                    href="https://maps.google.com/?q=Thamel,Kathmandu,Nepal"
                    rel="noopener noreferrer"
                    target="_blank"
                    aria-label="Open office on Google Maps"
                  >
                    <ArrowUpRight className="h-4 w-4 shrink-0" />
                  </a>
                </div>
              </div>
              <p className="text-xs text-[#62746A] px-1">
                20 minutes drive from Tribhuvan International Airport (KTM).
                Private vehicle pickup included on expedition arrivals.
              </p>
            </div>

            {/* Guide Quote Card */}
            <GlassCard
              variant="sunset"
              hoverLift={false}
              className="rounded-3xl p-6"
            >
              <div className="relative z-10 space-y-3">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    className="w-12 h-12 rounded-full object-cover shadow-xs grayscale contrast-110"
                    alt="Expedition Lead"
                    src={REDESIGN_MEDIA.aboutExpedition}
                  />
                  <div>
                    <div className="font-display text-[15px] font-bold text-[#15201B]">
                      Ang Dawa Sherpa
                    </div>
                    <div className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#2D634E]">
                      Chief Field Coordinator
                    </div>
                  </div>
                </div>
                <p className="text-[14px] italic text-[#3A4A42] leading-relaxed">
                  &ldquo;Every crossing rewards patience and local judgment.
                  When you write to us, our operational leads review real trail
                  conditions before replying.&rdquo;
                </p>
              </div>
            </GlassCard>
          </div>

          {/* RIGHT COLUMN: Liquid Glass Enquiry Form */}
          <div className="lg:col-span-7" id="inquiry-form">
            <GlassCard
              variant="sunset"
              hoverLift={false}
              className="rounded-3xl p-6 sm:p-9"
            >
              <div className="relative z-10 space-y-6">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                    Direct Communication
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-[#15201B]">
                    Send a Message
                  </h2>
                  <p className="text-[14.5px] text-[#3A4A42]">
                    Submit your expedition inquiry, private group request, or
                    permit questions below.
                  </p>
                </div>

                {!successSubmitted ? (
                  <form className="space-y-5" onSubmit={handleSubmit}>
                    <div className="space-y-1.5">
                      <label
                        className="text-xs font-semibold uppercase tracking-[0.08em] text-[#3A4A42] block"
                        htmlFor="full-name"
                      >
                        Full Name <span className="text-[#2D634E]">*</span>
                      </label>
                      <input
                        className="w-full px-4 py-3 rounded-xl bg-white/70 text-[#15201B] placeholder:text-[#62746A] text-sm focus:outline-none focus:bg-white/95 focus:border-[#2D634E] transition-all border border-white/85"
                        id="full-name"
                        placeholder="Your full name"
                        required
                        type="text"
                        value={formState.fullName}
                        onChange={(e) =>
                          setFormState({
                            ...formState,
                            fullName: e.target.value,
                          })
                        }
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label
                          className="text-xs font-semibold uppercase tracking-[0.08em] text-[#3A4A42] block"
                          htmlFor="email-address"
                        >
                          Email Address{" "}
                          <span className="text-[#2D634E]">*</span>
                        </label>
                        <input
                          className="w-full px-4 py-3 rounded-xl bg-white/70 text-[#15201B] placeholder:text-[#62746A] text-sm focus:outline-none focus:bg-white/95 focus:border-[#2D634E] transition-all border border-white/85"
                          id="email-address"
                          placeholder="you@domain.com"
                          required
                          type="email"
                          value={formState.email}
                          onChange={(e) =>
                            setFormState({
                              ...formState,
                              email: e.target.value,
                            })
                          }
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          className="text-xs font-semibold uppercase tracking-[0.08em] text-[#3A4A42] block"
                          htmlFor="phone-number"
                        >
                          Phone / WhatsApp{" "}
                          <span className="text-[#2D634E]">*</span>
                        </label>
                        <input
                          className="w-full px-4 py-3 rounded-xl bg-white/70 text-[#15201B] placeholder:text-[#62746A] text-sm focus:outline-none focus:bg-white/95 focus:border-[#2D634E] transition-all border border-white/85"
                          id="phone-number"
                          placeholder="+1 555 000 0000"
                          required
                          type="tel"
                          value={formState.phone}
                          onChange={(e) =>
                            setFormState({
                              ...formState,
                              phone: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold uppercase tracking-[0.08em] text-[#3A4A42] block">
                        Expedition Interest
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {interests.map((interest) => (
                          <button
                            key={interest}
                            onClick={() => setSelectedInterest(interest)}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                              selectedInterest === interest
                                ? "bg-[#2D634E] text-[#F7FAF7] shadow-xs"
                                : "border border-white/85 bg-white/60 text-[#3A4A42] hover:border-[#2D634E]/45 hover:text-[#15201B]"
                            }`}
                            type="button"
                          >
                            {interest}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        className="text-xs font-semibold uppercase tracking-[0.08em] text-[#3A4A42] block"
                        htmlFor="inquiry-message"
                      >
                        Message or Route Inquiry{" "}
                        <span className="text-[#2D634E]">*</span>
                      </label>
                      <textarea
                        className="w-full p-4 rounded-2xl bg-white/70 text-[#15201B] placeholder:text-[#62746A] text-sm focus:outline-none focus:bg-white/95 focus:border-[#2D634E] transition-all resize-y border border-white/85"
                        id="inquiry-message"
                        placeholder="Share preferred travel window, group size, or questions..."
                        required
                        rows={5}
                        value={formState.message}
                        onChange={(e) =>
                          setFormState({
                            ...formState,
                            message: e.target.value,
                          })
                        }
                      />
                    </div>

                    {errorMsg && (
                      <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-800 font-medium">
                        {errorMsg}
                      </p>
                    )}

                    <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                      <button
                        className="inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full bg-[#2D634E] hover:bg-[#214D3C] text-[#F7FAF7] text-sm font-semibold transition-colors shadow-sm group cursor-pointer disabled:opacity-50"
                        type="submit"
                        disabled={isSubmitting}
                      >
                        <span>
                          {isSubmitting ? "Sending..." : "Send Inquiry"}
                        </span>
                        <ArrowRight
                          className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </button>
                      <div className="flex items-center gap-2 text-[#62746A] text-xs font-medium">
                        <Lock className="h-3.5 w-3.5 shrink-0 text-[#2D634E]" />
                        <span>Direct to Kathmandu Operations Desk</span>
                      </div>
                    </div>
                  </form>
                ) : (
                  <div
                    className="p-7 rounded-2xl border border-white/85 bg-white/65 space-y-4"
                    id="success-state"
                  >
                    <div className="flex items-center gap-3 text-emerald-800 font-display text-xl font-bold">
                      <BadgeCheck className="h-7 w-7 shrink-0" />
                      <span>Inquiry Sent to Kathmandu Desk</span>
                    </div>
                    {reference && (
                      <span className="tabular-meta inline-block rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-[#2D634E] border border-[#2D634E]/25">
                        Ref · {reference}
                      </span>
                    )}
                    <p className="text-sm text-[#3A4A42] leading-relaxed">
                      Namaste, <strong className="text-[#15201B]">{formState.fullName}</strong>. Your inquiry
                      regarding <em>{selectedInterest}</em> has been logged
                      directly with our team in Thamel. We will respond to{" "}
                      <strong className="text-[#15201B]">{formState.email}</strong> shortly.
                    </p>
                    <button
                      type="button"
                      className="px-6 py-2.5 rounded-full bg-[#2D634E] hover:bg-[#214D3C] text-[#F7FAF7] text-xs font-semibold transition-colors cursor-pointer"
                      onClick={() => {
                        setSuccessSubmitted(false);
                        setReference("");
                        setFormState({
                          fullName: "",
                          email: "",
                          phone: "",
                          message: "",
                        });
                      }}
                    >
                      Send Another Inquiry
                    </button>
                  </div>
                )}

                <div className="pt-2">
                  <div className="p-4 sm:p-5 rounded-2xl border border-white/80 bg-white/50 flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-full bg-[#2D634E]/12 flex items-center justify-center text-[#2D634E] shrink-0 mt-0.5">
                      <ShieldCheck className="h-4.5 w-4.5 shrink-0" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                        Direct Operator Guarantee
                      </h3>
                      <p className="text-xs sm:text-[13px] text-[#3A4A42] leading-relaxed">
                        Direct liaison with licensed Nepali mountain guides. No
                        third-party booking brokers—your message goes straight
                        to the leaders running your trek.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </GlassCard>
          </div>
        </div>

        {/* 3. Operational Trust Bar */}
        <GlassCard
          variant="sunset"
          hoverLift={false}
          className="rounded-3xl p-6 sm:p-8"
        >
          <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              {
                eyebrow: "Satellite Comm",
                title: "Garmin inReach",
                desc: "Active on high-pass expeditions",
              },
              {
                eyebrow: "Permit Desk",
                title: "TIMS & NTB Sync",
                desc: "Direct Ministry of Tourism permits",
              },
              {
                eyebrow: "Heli Evacuation",
                title: "B3e Longranger",
                desc: "Direct charter protocols on file",
              },
              {
                eyebrow: "Response Time",
                title: "< 14 Hours",
                desc: "Standard guide review turnaround",
              },
            ].map((item) => (
              <div key={item.eyebrow} className="space-y-1">
                <span className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#2D634E] block">
                  {item.eyebrow}
                </span>
                <span className="font-display tabular-meta text-lg font-bold text-[#15201B] block">
                  {item.title}
                </span>
                <p className="text-xs text-[#62746A]">{item.desc}</p>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
