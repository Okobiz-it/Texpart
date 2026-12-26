import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Quotation from "@/models/Quotation";
import { getSafeUrl } from "@/lib/security";

export const dynamic = "force-dynamic";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();

    const fullName = typeof body?.fullName === "string" ? body.fullName.trim() : "";
    const companyName = typeof body?.companyName === "string" ? body.companyName.trim() : "";
    const designation = typeof body?.designation === "string" ? body.designation.trim().slice(0, 120) : "";
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
    const productName = typeof body?.productName === "string" ? body.productName.trim().slice(0, 200) : "";
    const moqQuantity = typeof body?.moqQuantity === "string" ? body.moqQuantity.trim().slice(0, 100) : "";
    const noteContent = typeof body?.noteContent === "string" ? body.noteContent.trim().slice(0, 8000) : "";
    const requiredDeliveryDate =
      typeof body?.requiredDeliveryDate === "string" ? body.requiredDeliveryDate.trim().slice(0, 60) : "";
    const rawArtworkUrl = typeof body?.artworkUrl === "string" ? body.artworkUrl.trim() : "";
    const artworkName = typeof body?.artworkName === "string" ? body.artworkName.trim().slice(0, 200) : "";

    if (!fullName || !companyName || !email || !phone) {
      return NextResponse.json(
        { success: false, error: "Missing required contact fields" },
        { status: 400 }
      );
    }

    if (!EMAIL_REGEX.test(email) || email.length > 200) {
      return NextResponse.json(
        { success: false, error: "Please provide a valid email address" },
        { status: 400 }
      );
    }

    if (fullName.length > 150 || companyName.length > 200 || phone.length > 40) {
      return NextResponse.json(
        { success: false, error: "One or more fields exceed the maximum allowed length" },
        { status: 400 }
      );
    }

    let safeArtworkUrl = "";
    if (rawArtworkUrl) {
      const validated = getSafeUrl(rawArtworkUrl);
      if (!validated) {
        return NextResponse.json(
          { success: false, error: "Artwork link must be a valid http:// or https:// URL" },
          { status: 400 }
        );
      }
      safeArtworkUrl = validated.slice(0, 1000);
    }

    const newQuotation = await Quotation.create({
      fullName,
      companyName,
      designation,
      email,
      phone,
      productName: productName || "General Production",
      moqQuantity: moqQuantity || "5,000 pcs",
      noteContent,
      requiredDeliveryDate,
      artworkUrl: safeArtworkUrl,
      artworkName,
      doc_type: "INQUIRY",
      status: "NEW",
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          id: newQuotation._id.toString(),
          fullName: newQuotation.fullName,
          companyName: newQuotation.companyName,
          email: newQuotation.email,
          phone: newQuotation.phone,
          productName: newQuotation.productName,
          moqQuantity: newQuotation.moqQuantity,
          status: newQuotation.status,
          createdAt: newQuotation.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("POST /api/quotations error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to submit quotation" },
      { status: 500 }
    );
  }
}
