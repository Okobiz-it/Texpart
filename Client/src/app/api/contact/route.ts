import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import ContactMessage from "@/models/ContactMessage";

export const dynamic = "force-dynamic";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();

    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const comment = typeof body?.comment === "string" ? body.comment.trim() : "";

    if (!name || !phone || !email || !comment) {
      return NextResponse.json(
        { success: false, error: "All fields are required" },
        { status: 400 }
      );
    }

    if (!EMAIL_REGEX.test(email) || email.length > 200) {
      return NextResponse.json(
        { success: false, error: "Please provide a valid email address" },
        { status: 400 }
      );
    }

    if (name.length > 150 || phone.length > 40 || comment.length > 5000) {
      return NextResponse.json(
        { success: false, error: "One or more fields exceed the maximum allowed length" },
        { status: 400 }
      );
    }

    const newMsg = await ContactMessage.create({
      name,
      phone,
      email,
      comment,
      status: "NEW",
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          id: newMsg._id.toString(),
          name: newMsg.name,
          phone: newMsg.phone,
          email: newMsg.email,
          status: newMsg.status,
          createdAt: newMsg.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("POST /api/contact error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to submit message" },
      { status: 500 }
    );
  }
}
