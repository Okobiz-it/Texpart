import { NextRequest, NextResponse } from "next/server";
import { uploadToCloudinary, deleteFromCloudinary } from "@/lib/cloudinary";
import { compressImageBuffer, compressDataUri } from "@/lib/imageCompress";
import {
  ALLOWED_UPLOAD_MIMES,
  MAX_UPLOAD_BYTES,
  sanitizeUploadFolder,
} from "@/lib/security";

function validateDataUri(dataUri: string): { valid: boolean; error?: string } {
  const match = dataUri.match(/^data:([a-zA-Z0-9/+.-]+);base64,([A-Za-z0-9+/=\s]+)$/);
  if (!match) {
    return { valid: false, error: "Invalid file encoding format." };
  }
  const mime = match[1].toLowerCase();
  if (!ALLOWED_UPLOAD_MIMES.has(mime)) {
    return { valid: false, error: `File type "${mime}" is not allowed.` };
  }
  const approxBytes = Math.floor((match[2].length * 3) / 4);
  if (approxBytes > MAX_UPLOAD_BYTES) {
    return { valid: false, error: "File exceeds maximum allowed size of 10 MB." };
  }
  return { valid: true };
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File | null;
      const folder = sanitizeUploadFolder(formData.get("folder") as string | null, "texpart");

      if (!file) {
        return NextResponse.json({ error: "No file provided" }, { status: 400 });
      }
      if (!ALLOWED_UPLOAD_MIMES.has(file.type.toLowerCase())) {
        return NextResponse.json(
          { error: `File type "${file.type || "unknown"}" is not allowed.` },
          { status: 400 }
        );
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        return NextResponse.json(
          { error: "File exceeds maximum allowed size of 10 MB." },
          { status: 400 }
        );
      }

      const bytes = await file.arrayBuffer();
      const rawBuffer = Buffer.from(bytes);

      // Silently compress image with sharp before uploading to Cloudinary
      const { buffer, mimeType } = await compressImageBuffer(
        rawBuffer,
        file.type,
        folder
      );
      const base64 = `data:${mimeType};base64,${buffer.toString("base64")}`;

      const result = await uploadToCloudinary(base64, folder);
      return NextResponse.json({
        success: true,
        url: result.secure_url,
        public_id: result.public_id,
      });
    } else {
      const body = await req.json();
      const { file } = body;
      const folder = sanitizeUploadFolder(body.folder, "texpart");

      if (!file || typeof file !== "string") {
        return NextResponse.json(
          { error: "No base64 file data provided" },
          { status: 400 }
        );
      }

      const check = validateDataUri(file);
      if (!check.valid) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }

      // Silently compress image with sharp before uploading to Cloudinary
      const compressedDataUri = await compressDataUri(file, folder);

      const result = await uploadToCloudinary(compressedDataUri, folder);
      return NextResponse.json({
        success: true,
        url: result.secure_url,
        public_id: result.public_id,
      });
    }
  } catch (error: any) {
    console.error("Cloudinary upload error:", error);
    return NextResponse.json(
      { error: "Failed to upload image to Cloudinary" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    const { url, public_id } = body;
    const target = url || public_id;

    if (!target || typeof target !== "string") {
      return NextResponse.json(
        { error: "No image URL or public_id provided for deletion" },
        { status: 400 }
      );
    }

    const result = await deleteFromCloudinary(target);
    return NextResponse.json({
      success: result.success,
      result: result.result,
      error: result.error,
    });
  } catch (error: any) {
    console.error("Cloudinary delete error:", error);
    return NextResponse.json(
      { error: "Failed to delete image from Cloudinary" },
      { status: 500 }
    );
  }
}
