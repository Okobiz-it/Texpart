import React from "react";
import { Metadata } from "next";
import { connectToDatabase } from "@/lib/mongodb";
import HeroBanner from "@/models/HeroBanner";
import HeroSlider, { HeroBannerItem } from "@/components/home/HeroSlider";
import ProductRangeSection from "@/components/home/ProductRangeSection";
import WhyTexpartSection from "@/components/home/WhyTexpartSection";
import CoreDivisionsSection from "@/components/home/CoreDivisionsSection";
import OurPromiseSection from "@/components/home/OurPromiseSection";
import CertificationsSection from "@/components/home/CertificationsSection";
import ClientsSection from "@/components/home/ClientsSection";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Texpart — Design & Accessories | Commercial Printing, Garments Accessories & Packaging",
  description:
    "ONE PARTNER. MULTIPLE SOLUTIONS. Customized B2B solutions across Commercial Printing, Garments Accessories, Packaging Solutions, and Promotional Products.",
};

async function getInitialHeroBanners(): Promise<HeroBannerItem[]> {
  try {
    await connectToDatabase();
    const banners = await HeroBanner.find({ isActive: true })
      .sort({ order: 1, createdAt: -1 })
      .lean();

    return banners.map((doc: any) => ({
      id: doc._id.toString(),
      src: doc.imageUrl || "",
      alt: doc.altText || doc.title || "Hero Banner",
      title: doc.title || "",
    }));
  } catch (err) {
    console.error("Failed to fetch initial hero banners:", err);
    return [];
  }
}

export default async function HomePage() {
  const initialBanners = await getInitialHeroBanners();

  return (
    <div className="bg-white min-h-screen text-[#0A2540]">
      {/* 1. Hero Banners Slider (SSR-hydrated for instant LCP) */}
      <HeroSlider initialBanners={initialBanners} />

      {/* 2. Our Product Range (Up to 10 Featured Products) */}
      <ProductRangeSection />

      {/* 3. Why Texpart (One Partner. Multiple Solutions. & 5 Commitments) */}
      <WhyTexpartSection />

      {/* 4. Core Divisions (Commercial Printing, Garments Accessories, Packaging, Promotional) */}
      <CoreDivisionsSection />

      {/* 5. Global Quality Certifications (Only shown if activated from Admin) */}
      <CertificationsSection />

      {/* 6. Global Client Partners Grid (Stacked, only shown if activated from Admin) */}
      <ClientsSection />

      {/* 7. Our Promise (Your Requirement. Our Responsibility.) */}
      <OurPromiseSection />
    </div>
  );
}
