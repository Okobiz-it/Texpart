import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Product from "@/models/Product";
import { escapeRegex } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const division = searchParams.get("division");
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const featured = searchParams.get("featured");

    const query: any = {};

    if (division && division !== "all") {
      // Strictly match the product's own assigned division (normalize packaging alias only)
      const normalizedDivision =
        division === "packaging" ? "packaging-solutions" : division;
      query.division = normalizedDivision;
    }

    if (category && category !== "All") {
      query.category = { $regex: new RegExp(`^${escapeRegex(category.trim())}$`, "i") };
    }

    if (featured === "true") {
      query.isFeatured = true;
    }

    if (search && search.trim()) {
      const q = escapeRegex(search.trim());
      const searchConditions = [
        { name: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
        { category: { $regex: q, $options: "i" } },
      ];
      if (query.$or) {
        query.$and = [{ $or: query.$or }, { $or: searchConditions }];
        delete query.$or;
      } else {
        query.$or = searchConditions;
      }
    }

    const docs = await Product.find(query).sort({ createdAt: -1 }).lean();

    const products = docs.map((doc: any) => ({
      id: doc.slug || doc._id.toString(),
      mongoId: doc._id.toString(),
      name: doc.name,
      slug: doc.slug,
      division: doc.division,
      category: doc.category || "General",
      shortDesc: doc.description ? doc.description.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 160) : "",
      fullDesc: doc.description || "",
      description: doc.description || "",
      image: doc.frontImage,
      frontImage: doc.frontImage,
      images: doc.images || (doc.frontImage ? [doc.frontImage] : []),
      galleryImages: doc.images || (doc.frontImage ? [doc.frontImage] : []),
      isFeatured: !!doc.isFeatured,
      collectionId: doc.division?.includes("private") || doc.division?.includes("garments") ? "accessories" : "commercial",
      collection: doc.division?.includes("private") || doc.division?.includes("garments") ? "Apparel Accessories & Packaging" : "Commercial Printing & Promotional Products",
    }));

    return NextResponse.json({ success: true, products });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
