"use client";

import React from "react";
import { useQuote } from "@/context/QuoteContext";
import { ArrowRight } from "lucide-react";
import AboutOverviewSection from "@/components/about/AboutOverviewSection";
import AboutPositioningSection from "@/components/about/AboutPositioningSection";
import VisionMissionSection from "@/components/about/VisionMissionSection";
import ThreeICommitmentSection from "@/components/about/ThreeICommitmentSection";
import CoreValuesSection from "@/components/about/CoreValuesSection";

export default function AboutPage() {
  const { openGeneralQuote } = useQuote();

  return (
    <div className="bg-white min-h-screen text-[#0A2540]">
      {/* 1. ABOUT HERO BANNER */}
      <section className="pt-32 sm:pt-36 pb-14 sm:pb-16 bg-gradient-to-r from-[#061730] via-[#0A2540] to-[#003B73] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-3">
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-heading font-black uppercase tracking-tight text-white leading-tight">
              About Texpart <br className="hidden sm:inline" />
              <span className="text-blue-400">Design &amp; Accessories</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 font-light leading-relaxed">
              DESIGN &bull; DEVELOP &bull; PRODUCE &bull; PACK &bull; DELIVER &mdash; One Partner. Multiple Solutions. Operating from our Motijheel, Dhaka headquarters to serve international fashion houses, buying offices, and corporate organizations worldwide.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                onClick={openGeneralQuote}
                className="px-6 py-2.5 rounded-[4px] bg-[#0066CC] hover:bg-[#0052CC] text-white text-xs font-heading font-bold uppercase tracking-wider transition-colors shadow-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Request a Quote</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT TEXPART (EXACT SPECIFIED OVERVIEW WITHOUT OUTDATED HEADING) */}
      <AboutOverviewSection />

      {/* 3. OUR POSITIONING */}
      <AboutPositioningSection />

      {/* 4. OUR LONG-TERM VISION & MISSION */}
      <VisionMissionSection />

      {/* 5. OUR 3I COMMITMENT */}
      <ThreeICommitmentSection />

      {/* 6. OUR CORE VALUES */}
      <CoreValuesSection />
    </div>
  );
}
