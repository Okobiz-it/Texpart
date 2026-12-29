interface CompressTarget {
  maxWidth: number;
  maxHeight: number;
  quality: number;
}

function getTargetForFolder(folder: string): CompressTarget {
  if (folder.includes("banners")) {
    return { maxWidth: 2560, maxHeight: 1200, quality: 84 };
  }
  if (folder.includes("partners") || folder.includes("certifications")) {
    return { maxWidth: 800, maxHeight: 800, quality: 88 };
  }
  // products, gallery, and default
  return { maxWidth: 1600, maxHeight: 1600, quality: 82 };
}

/**
 * Compresses an uploaded image buffer silently using sharp before storing it
 * on Cloudinary. Preserves transparency, auto-orients via EXIF, never upscales,
 * skips PDFs / animated GIFs, and gracefully falls back to the original buffer
 * if sharp fails or cannot shrink the image further.
 */
export async function compressImageBuffer(
  buffer: Buffer,
  mimeType: string,
  folder: string = "texpart"
): Promise<{ buffer: Buffer; mimeType: string; compressed: boolean }> {
  const normalizedMime = (mimeType || "").toLowerCase();

  // Only compress raster images (skip PDFs and anything non-image)
  if (!normalizedMime.startsWith("image/")) {
    return { buffer, mimeType: normalizedMime, compressed: false };
  }

  try {
    const sharpModule = await import("sharp");
    const sharp = sharpModule.default;
    const metadata = await sharp(buffer).metadata();

    // Preserve animated GIFs untouched
    if (normalizedMime === "image/gif" && metadata.pages && metadata.pages > 1) {
      return { buffer, mimeType: normalizedMime, compressed: false };
    }

    const { maxWidth, maxHeight, quality } = getTargetForFolder(folder);
    const hasAlpha = Boolean(metadata.hasAlpha);

    const compressedBuffer = await sharp(buffer)
      .rotate() // Auto-orient based on EXIF metadata
      .resize({
        width: maxWidth,
        height: maxHeight,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({
        quality: hasAlpha ? Math.max(quality, 86) : quality,
        alphaQuality: 90,
        effort: 4,
      })
      .toBuffer();

    // Only keep compressed output if it is actually smaller
    if (compressedBuffer.length < buffer.length) {
      return {
        buffer: compressedBuffer,
        mimeType: "image/webp",
        compressed: true,
      };
    }

    return { buffer, mimeType: normalizedMime, compressed: false };
  } catch (err) {
    console.warn("[imageCompress] Falling back to original buffer:", err);
    return { buffer, mimeType: normalizedMime, compressed: false };
  }
}

/**
 * Decodes a base64 data URI, compresses the image with sharp, and returns
 * a ready-to-upload data URI.
 */
export async function compressDataUri(
  dataUri: string,
  folder: string = "texpart"
): Promise<string> {
  const match = dataUri.match(/^data:([a-zA-Z0-9/+.-]+);base64,([\s\S]+)$/);
  if (!match) return dataUri;

  const mime = match[1].toLowerCase();
  const rawBuffer = Buffer.from(match[2], "base64");
  const result = await compressImageBuffer(rawBuffer, mime, folder);
  if (!result.compressed) return dataUri;
  return `data:${result.mimeType};base64,${result.buffer.toString("base64")}`;
}
