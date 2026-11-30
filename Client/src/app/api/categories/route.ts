import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Category from "@/models/Category";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const division = searchParams.get("division");

    const query: Record<string, unknown> = { isActive: true };
    if (division && division !== "all") {
      query.division = division;
    }

    const categories = await Category.find(query)
      .sort({ division: 1, order: 1, name: 1 })
      .lean();

    return NextResponse.json({
      success: true,
      categories: categories.map((cat: any) => ({
        id: cat._id.toString(),
        name: cat.name,
        slug: cat.slug,
        division: cat.division,
        order: cat.order ?? 0,
      })),
    });
  } catch (error: any) {
    console.error("[Client API GET /categories] Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}
