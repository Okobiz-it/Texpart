import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import GalleryItem from "@/models/GalleryItem";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");

    const query: any = {};
    if (category && category !== "all") {
      query.category = category;
    }

    const items = await GalleryItem.find(query).sort({ order: 1, createdAt: -1 }).lean();

    const formatted = items.map((doc: any) => ({
      id: doc._id.toString(),
      title: doc.title || "",
      category: doc.category || "garment-production",
      categoryLabel: doc.categoryLabel || "Garment Production",
      aspect: doc.aspect || "square",
      image: doc.image || "",
      description: doc.description || "",
      location: doc.location || "Dhaka Facility",
      meta: doc.meta || "",
      order: doc.order ?? 0,
      createdAt: doc.createdAt?.toISOString?.() || new Date().toISOString(),
      updatedAt: doc.updatedAt?.toISOString?.() || new Date().toISOString(),
    }));

    return NextResponse.json({ success: true, data: formatted });
  } catch (error: any) {
    console.error("GET /api/gallery error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch gallery items" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();

    const {
      title,
      category,
      categoryLabel,
      aspect,
      image,
      description,
      location,
      meta,
      order,
    } = body;

    if (!image) {
      return NextResponse.json(
        { success: false, error: "Image is required" },
        { status: 400 }
      );
    }

    const created = await GalleryItem.create({
      title: title ? title.trim() : "Gallery Photo",
      category: category || "general",
      categoryLabel: categoryLabel || "Gallery",
      aspect: aspect || "square",
      image,
      description: description || "",
      location: location || "Dhaka Facility",
      meta: meta || "",
      order: typeof order === "number" ? order : 0,
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          id: created._id.toString(),
          title: created.title,
          category: created.category,
          categoryLabel: created.categoryLabel,
          aspect: created.aspect,
          image: created.image,
          description: created.description,
          location: created.location,
          meta: created.meta,
          order: created.order,
          createdAt: created.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("POST /api/gallery error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create gallery item" },
      { status: 500 }
    );
  }
}
