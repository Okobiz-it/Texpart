import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import HeroBanner from "@/models/HeroBanner";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectToDatabase();
    const banners = await HeroBanner.find({ isActive: true })
      .sort({ order: 1, createdAt: -1 })
      .lean();

    if (!banners || banners.length === 0) {
      return NextResponse.json(
        { success: true, data: [] },
        { headers: { "Cache-Control": "no-store, max-age=0" } }
      );
    }

    const formatted = banners.map((doc: any) => ({
      id: doc._id.toString(),
      src: doc.imageUrl || "",
      alt: doc.altText || doc.title || "Hero Banner",
      title: doc.title || "",
      subtitle: doc.subtitle || "",
      linkUrl: doc.linkUrl && !doc.linkUrl.includes("services") ? doc.linkUrl : "",
      order: doc.order ?? 0,
    }));

    return NextResponse.json(
      { success: true, data: formatted },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error: any) {
    console.error("GET /api/hero-banners error:", error);
    return NextResponse.json(
      { success: false, data: [] },
      { status: 500, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }
}
