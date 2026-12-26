import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import SiteSetting from "@/models/SiteSetting";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectToDatabase();
    const settingsDocs = await SiteSetting.find({}, { key: 1, value: 1, _id: 0 }).lean();

    const settings: Record<string, any> = {
      show_certifications_section: true,
      show_clients_section: true,
    };

    for (const doc of settingsDocs) {
      settings[doc.key] = doc.value;
    }

    return NextResponse.json({
      success: true,
      settings,
    });
  } catch (error: any) {
    console.error("Error fetching site settings:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch settings",
        settings: {
          show_certifications_section: true,
          show_clients_section: true,
        },
      },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();

    if (body?.key !== undefined && body?.value !== undefined) {
      await SiteSetting.findOneAndUpdate(
        { key: String(body.key) },
        { key: String(body.key), value: body.value },
        { upsert: true, new: true }
      );
    } else if (body && typeof body === "object") {
      const updates = Object.entries(body);
      await Promise.all(
        updates.map(([key, value]) =>
          SiteSetting.findOneAndUpdate(
            { key },
            { key, value },
            { upsert: true, new: true }
          )
        )
      );
    }

    const settingsDocs = await SiteSetting.find({}, { key: 1, value: 1, _id: 0 }).lean();
    const settings: Record<string, any> = {
      show_certifications_section: true,
      show_clients_section: true,
    };

    for (const doc of settingsDocs) {
      settings[doc.key] = doc.value;
    }

    return NextResponse.json({
      success: true,
      settings,
    });
  } catch (error: any) {
    console.error("Error updating site settings:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update settings" },
      { status: 500 }
    );
  }
}
