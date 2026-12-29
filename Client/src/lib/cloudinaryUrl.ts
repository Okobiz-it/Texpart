/**
 * Returns true if the URL is hosted on Cloudinary's image delivery CDN.
 */
export function isCloudinaryUrl(url?: string | null): boolean {
  if (!url || typeof url !== "string") return false;
  return url.includes("res.cloudinary.com") && url.includes("/image/upload/");
}

/**
 * Returns true for URLs that must bypass Next.js /_next/image optimization
 * (Cloudinary CDN, blob previews, data URIs).
 */
export function shouldBypassNextImageOptimizer(url?: string | null): boolean {
  if (!url || typeof url !== "string") return false;
  return (
    isCloudinaryUrl(url) ||
    url.startsWith("blob:") ||
    url.startsWith("data:")
  );
}

/**
 * Rewrites a Cloudinary delivery URL to serve automatically optimized
 * format (AVIF/WebP), crisp quality (q_auto:good), and capped width
 * directly from Cloudinary's global CDN, bypassing the server-side
 * /_next/image proxy bottleneck on shared hosting.
 */
export function optimizeCloudinaryUrl(url?: string | null, width: number = 1200): string {
  if (!url || typeof url !== "string") return "";
  if (!isCloudinaryUrl(url)) {
    return url;
  }
  // Avoid duplicating transforms if already present
  if (/\/image\/upload\/[^/]*(f_auto|q_auto|w_\d+)/.test(url)) {
    return url;
  }
  return url.replace(
    "/image/upload/",
    `/image/upload/f_auto,q_auto:good,w_${width},c_limit/`
  );
}
