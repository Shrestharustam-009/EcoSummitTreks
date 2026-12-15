import Link from "next/link";
import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import TopographicContours from "@/components/redesign/TopographicContours";
import GlassCard from "@/components/storefront/GlassCard";
import { REDESIGN_MEDIA } from "@/lib/media";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import {
  Compass,
  FileCheck,
  Stethoscope,
  Footprints,
  Flag,
  ShieldCheck,
  Radio,
  CheckCircle2,
  XCircle,
  ArrowRight,
} from "lucide-react";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/process");
}

export default function ProcessPage() {
  const steps = [
    {
      stage: "Stage One",
      title: "Route Selection & Personal Fitness Intake",
      desc: "We review your prior trekking experience, altitude exposure, seasonal availability, and personal ambitions to recommend or tailor the ideal Himalayan route.",
      details: [
        "1-on-1 consultation with an expedition lead",
        "Personalized cardiovascular & strength prep plan",
        "Choosing between teahouse trek vs. alpine tenting",
      ],
      icon: Compass,
    },
    {
      stage: "Stage Two",
      title: "Permitting, Conservation & Liaison Clearances",
      desc: "Our Kathmandu operations desk secures all mandatory documentation weeks prior to arrival with zero administrative friction for you.",
      details: [
        "TIMS (Trekkers' Information Management System) cards",
        "Sagarmatha / Annapurna / Langtang National Park permits",
        "Restricted Area Permits (Manaslu, Upper Mustang, Nar Phu)",
      ],
      icon: FileCheck,
    },
    {
      stage: "Stage Three",
      title: "Kathmandu Arrival, Gear Check & Medical Protocol",
      desc: "Upon landing at Tribhuvan International Airport, you are greeted and transferred to your hotel for a thorough gear inspection and medical briefing.",
      details: [
        "Down jacket, boots, crampons & sleeping bag audit",
        "Medical history & altitude medication review",
        "Baseline pulse oximeter check & emergency contact registry",
      ],
      icon: Stethoscope,
    },
    {
      stage: "Stage Four",
      title: "Trail Execution, Acclimatization & Live Tracking",
      desc: "On the trail, every step adheres to strict altitude discipline. We hike high and sleep low with dedicated acclimatization rest stages.",
      details: [
        "Daily morning and evening SpO₂ & heart rate telemetry",
        "Garmin inReach satellite tracking shared with family",
        "Freshly prepared meals and boiled drinking water",
      ],
      icon: Footprints,
    },
    {
      stage: "Stage Five",
      title: "Summit Window, High Pass & Safe Return",
      desc: "Our expedition leads evaluate weather trends to time your ascent of high passes or base camps for clear skies, calm winds, and safe descent.",
      details: [
        "Early dawn departure for calm atmospheric winds",
        "24/7 emergency helicopter evacuation coordination",
        "Celebratory return dinner in Kathmandu",
      ],
      icon: Flag,
    },
  ];

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Our Process", path: "/process" },
        ])}
      />
      <div className="flex flex-col w-full bg-[#ECF0EB] text-[#15201B]">
        {/* 1. Deep Reddish Alpenglow Dusk Hero */}
        <section
          className="relative w-full pt-28 md:pt-32 pb-16 sm:pb-20 overflow-hidden text-[#F1F5F2]"
          style={{
            background: "linear-gradient(180deg, #162620 0%, #111C18 100%)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={REDESIGN_MEDIA.tripKhumbu}
            alt="Himalayan peaks at sunset"
            className="absolute inset-0 h-full w-full object-cover opacity-40"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(22, 38, 32,0.72) 0%, rgba(17, 28, 24,0.84) 56%, rgba(17, 28, 24,0.96) 100%)",
            }}
          />

          <div className="relative z-10 max-w-[1160px] mx-auto px-6 lg:px-10 text-center space-y-5">
            <p className="glass-dusk inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-[0.11em] text-[#88BFA1]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#88BFA1]" />
              <span>The Expedition Methodology</span>
            </p>

            <h1 className="font-display text-[clamp(2.2rem,4.5vw,3.5rem)] font-bold tracking-[-0.035em] leading-[1.05] text-[#F1F5F2] max-w-3xl mx-auto">
              Precision planning,{" "}
              <span className="text-[#88BFA1]">uncompromising safety.</span>
            </h1>

            <p className="text-[#F1F5F2]/80 text-[15.5px] sm:text-[16.5px] max-w-2xl mx-auto leading-[1.68]">
              From the moment you first enquire to the day you cross the high
              pass and return to Kathmandu, explore our five-stage expedition
              framework.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href="/destinations"
                className="px-7 py-3 rounded-full bg-[#2D634E] hover:bg-[#214D3C] text-[#F7FAF7] font-semibold text-sm shadow-md transition-colors inline-flex items-center gap-2"
              >
                <span>Choose Your Route</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/contact"
                className="glass-dusk px-7 py-3 rounded-full text-[#F1F5F2] hover:bg-white/15 font-semibold text-sm transition-colors inline-flex items-center gap-2"
              >
                <span>Speak With Our Desk</span>
              </Link>
            </div>
          </div>
        </section>

        {/* 2. The 5-Stage Chronology */}
        <section className="relative w-full overflow-hidden py-16 md:py-22">
          <TopographicContours corners={["bottom-left", "top-right"]} />
          <div className="relative z-10 max-w-[1160px] mx-auto px-6 lg:px-10 space-y-10">
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                Stage by Stage
              </p>
              <h2 className="font-display text-[clamp(1.75rem,2.8vw,2.45rem)] font-bold tracking-[-0.028em] text-[#15201B]">
                From Kathmandu to the High Summits
              </h2>
            </div>

            <div className="space-y-5">
              {steps.map((st, idx) => {
                const Icon = st.icon;
                return (
                  <GlassCard
                    key={st.title}
                    variant="sunset"
                    className="rounded-3xl p-6 sm:p-8"
                  >
                    <div className="relative z-10 flex flex-col md:flex-row gap-6 md:gap-8 items-start md:items-center">
                      <div className="flex items-center gap-4 shrink-0">
                        <span className="font-display tabular-meta text-2xl sm:text-3xl font-bold text-[#2D634E]/35">
                          {idx + 1}
                        </span>
                        <div className="w-12 h-12 rounded-2xl bg-[#2D634E]/12 border border-[#2D634E]/20 flex items-center justify-center text-[#2D634E] shrink-0">
                          <Icon className="w-6 h-6" />
                        </div>
                      </div>

                      <div className="flex-1 space-y-2.5">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#2D634E]">
                          {st.stage}
                        </span>
                        <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#15201B]">
                          {st.title}
                        </h3>
                        <p className="text-[14.5px] text-[#3A4A42] leading-[1.68]">
                          {st.desc}
                        </p>

                        <ul className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {st.details.map((d) => (
                            <li
                              key={d}
                              className="flex items-start gap-2 rounded-xl border border-white/80 bg-white/50 px-3 py-2 text-xs font-medium text-[#3A4A42]"
                            >
                              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#2D634E] shrink-0" />
                              <span>{d}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. Safety & Emergency Evacuation Infrastructure */}
        <section className="relative w-full py-16 md:py-20 bg-[#E4EBE3]/75 border-y border-[#15201B]/8">
          <div className="max-w-[1160px] mx-auto px-6 lg:px-10 space-y-10">
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                High-Altitude Medicine &amp; Evacuation
              </p>
              <h2 className="font-display text-[clamp(1.75rem,2.8vw,2.45rem)] font-bold tracking-[-0.028em] text-[#15201B]">
                Our Safety Infrastructure
              </h2>
              <p className="text-[14.5px] text-[#3A4A42] leading-relaxed">
                Direct coordination with high-altitude helicopter charter
                operators, CIWEC Hospital Kathmandu, and the Himalayan Rescue
                Association (HRA).
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  icon: Radio,
                  title: "Garmin inReach Satellite Link",
                  body: "Live GPS breadcrumb tracking and two-way satellite messaging to our 24/7 Kathmandu operations desk regardless of cellular signal.",
                },
                {
                  icon: Stethoscope,
                  title: "Daily Medical Monitoring",
                  body: "Twice-daily pulse oximetry and Lake Louise AMS scoring. Any early sign of Acute Mountain Sickness is managed immediately with rest or descent.",
                },
                {
                  icon: ShieldCheck,
                  title: "Heli Evacuation Coordination",
                  body: "Direct standby dispatch with AS350 B3e alpine helicopters. When emergency airlift is needed, rescue launches immediately from Kathmandu or Lukla.",
                },
              ].map((card) => (
                <GlassCard
                  key={card.title}
                  variant="sunset"
                  className="rounded-2xl p-6"
                >
                  <div className="relative z-10 space-y-3">
                    <div className="w-10 h-10 rounded-xl bg-[#2D634E]/12 text-[#2D634E] flex items-center justify-center">
                      <card.icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#15201B]">
                      {card.title}
                    </h3>
                    <p className="text-[13.5px] text-[#3A4A42] leading-relaxed">
                      {card.body}
                    </p>
                  </div>
                </GlassCard>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Transparent Ledger (Included vs Excluded) */}
        <section className="relative w-full py-16 md:py-22">
          <div className="max-w-[1160px] mx-auto px-6 lg:px-10 space-y-10">
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#2D634E]">
                No Hidden Fees
              </p>
              <h2 className="font-display text-[clamp(1.75rem,2.8vw,2.45rem)] font-bold tracking-[-0.028em] text-[#15201B]">
                Transparent Ledger: Included vs Excluded
              </h2>
              <p className="text-[14.5px] text-[#3A4A42] leading-relaxed">
                Every permit, transfer, and staff guarantee is clearly itemized
                before you step onto the trail.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <GlassCard
                variant="sunset"
                hoverLift={false}
                className="rounded-3xl p-6 sm:p-8"
              >
                <div className="relative z-10 space-y-4">
                  <div className="flex items-center gap-2.5 text-emerald-800 text-xs font-bold uppercase tracking-[0.1em]">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                    <span>What is always included</span>
                  </div>
                  <ul className="space-y-3 text-[14px] text-[#3A4A42]">
                    {[
                      "Airport transfers and Kathmandu hotel accommodation (twin-share)",
                      "Licensed, English-speaking Sherpa mountain guide & porters (1:2 ratio)",
                      "All domestic flights (e.g., Lukla, Pokhara) or private 4WD ground transport",
                      "All National Park, TIMS cards and Conservation Area permits",
                      "Teahouse lodging & three meals a day (breakfast, lunch, dinner) while trekking",
                      "First aid kit, medical oximeter and satellite communication backup",
                      "Complete porter insurance, fair wages, warm clothing and gear allowance",
                    ].map((inc) => (
                      <li key={inc} className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-700 mt-2 shrink-0" />
                        <span className="leading-relaxed">{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </GlassCard>

              <GlassCard
                variant="sunset"
                hoverLift={false}
                className="rounded-3xl p-6 sm:p-8"
              >
                <div className="relative z-10 space-y-4">
                  <div className="flex items-center gap-2.5 text-[#2D634E] text-xs font-bold uppercase tracking-[0.1em]">
                    <XCircle className="w-5 h-5 text-[#2D634E]" />
                    <span>What is excluded</span>
                  </div>
                  <ul className="space-y-3 text-[14px] text-[#3A4A42]">
                    {[
                      "International round-trip flights to and from Kathmandu",
                      "Nepal tourist entry visa ($30 for 15 days, $50 for 30 days at airport)",
                      "Personal travel and emergency helicopter evacuation insurance policy",
                      "Hot showers, battery device charging and Wi-Fi cards at high-altitude teahouses",
                      "Personal alcoholic beverages, sodas and bottled mineral water",
                      "Personal trekking equipment (boots, trekking poles, sleeping bag)",
                      "Discretionary tips for guides and porters at the conclusion of the trek",
                    ].map((exc) => (
                      <li key={exc} className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#2D634E]/60 mt-2 shrink-0" />
                        <span className="leading-relaxed">{exc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </GlassCard>
            </div>
          </div>
        </section>

        {/* 5. Bottom CTA */}
        <section className="pb-20">
          <div className="max-w-[1160px] mx-auto px-6 lg:px-10">
            <GlassCard
              variant="sunset"
              hoverLift={false}
              className="rounded-3xl p-8 sm:p-10 text-center"
            >
              <div className="relative z-10 max-w-2xl mx-auto space-y-4">
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-[#15201B]">
                  Take the first step onto the trail
                </h2>
                <p className="text-[14.5px] text-[#3A4A42] leading-relaxed">
                  Contact our expedition lead in Kathmandu to check seasonal
                  permit availability or customize an itinerary to your dates.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <Link
                    href="/destinations"
                    className="px-6 py-3 rounded-full bg-[#2D634E] hover:bg-[#214D3C] text-[#F7FAF7] font-semibold text-sm transition-colors"
                  >
                    Browse Destinations
                  </Link>
                  <Link
                    href="/contact"
                    className="glass-sunset px-6 py-3 rounded-full text-[#15201B] hover:text-[#2D634E] font-semibold text-sm transition-colors"
                  >
                    Contact Head Office
                  </Link>
                </div>
              </div>
            </GlassCard>
          </div>
        </section>
      </div>
    </>
  );
}
