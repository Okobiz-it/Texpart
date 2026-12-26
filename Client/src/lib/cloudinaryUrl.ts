/**
 * Rewrites a Cloudinary delivery URL to serve automatically optimized
 * format (AVIF/WebP), quality, and width directly from Cloudinary's CDN,
 * bypassing the server-side /_next/image proxy bottleneck.
 */
export function optimizeCloudinaryUrl(url: string, width: number = 1920): string {
  if (!url || typeof url !== "string") return "";
  if (!url.includes("res.cloudinary.com") || !url.includes("/image/upload/")) {
    return url;
  }
  // Avoid duplicating transforms if already present
  if (/\/image\/upload\/[^/]*(f_auto|q_auto|w_\d+)/.test(url)) {
    return url;
  }
  return url.replace(
    "/image/upload/",
    `/image/upload/f_auto,q_auto,w_${width},c_limit/`
  );
}
