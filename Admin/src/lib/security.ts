const DISALLOWED_TAGS =
  /<(script|style|iframe|object|embed|form|input|button|textarea|select|meta|link|base|svg|math|noscript|template)[^>]*>[\s\S]*?<\/\1>|<(script|style|iframe|object|embed|form|input|button|textarea|select|meta|link|base|svg|math|noscript|template)[^>]*\/?>/gi;

const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "hr",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "ul",
  "ol",
  "li",
  "blockquote",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "span",
  "div",
  "a",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "sub",
  "sup",
]);

/**
 * Escapes user input for safe use inside MongoDB $regex or new RegExp().
 * Prevents ReDoS and regex injection attacks.
 */
export function escapeRegex(input: string, maxLength: number = 100): string {
  return input
    .slice(0, maxLength)
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Validates that a URL uses an allowed web scheme (http: or https:).
 * Prevents javascript:, vbscript:, and data: URL XSS.
 */
export function getSafeUrl(raw?: string | null): string | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Zero-dependency HTML sanitizer for rich text content rendered with
 * dangerouslySetInnerHTML. Works in both Node SSR and browser runtimes.
 */
export function sanitizeHtml(input?: string | null): string {
  if (!input || typeof input !== "string") return "";

  let cleaned = input.replace(/<!--[\s\S]*?-->/g, "");
  // Iteratively strip dangerous container tags to defeat nested tags
  let prev = "";
  while (cleaned !== prev) {
    prev = cleaned;
    cleaned = cleaned.replace(DISALLOWED_TAGS, "");
  }

  return cleaned.replace(
    /<\/?([a-zA-Z0-9-]+)([^>]*)>/g,
    (fullMatch, rawTag: string, rawAttrs: string) => {
      const tag = rawTag.toLowerCase();
      if (!ALLOWED_TAGS.has(tag)) return "";

      if (fullMatch.startsWith("</")) {
        return `</${tag}>`;
      }

      const safeAttrs: string[] = [];

      if (tag === "a") {
        const hrefMatch = rawAttrs.match(
          /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i
        );
        const hrefValue = hrefMatch?.[1] ?? hrefMatch?.[2] ?? hrefMatch?.[3] ?? "";
        const safeHref = getSafeUrl(hrefValue);
        if (safeHref) {
          safeAttrs.push(`href="${safeHref.replace(/"/g, "&quot;")}"`);
          safeAttrs.push(`target="_blank"`);
          safeAttrs.push(`rel="noopener noreferrer"`);
        }
      }

      if (tag === "th" || tag === "td") {
        const colspanMatch = rawAttrs.match(/\bcolspan\s*=\s*["']?(\d{1,2})["']?/i);
        const rowspanMatch = rawAttrs.match(/\browspan\s*=\s*["']?(\d{1,2})["']?/i);
        if (colspanMatch) safeAttrs.push(`colspan="${colspanMatch[1]}"`);
        if (rowspanMatch) safeAttrs.push(`rowspan="${rowspanMatch[1]}"`);
      }

      const isSelfClosing = tag === "br" || tag === "hr";
      const attrStr = safeAttrs.length > 0 ? ` ${safeAttrs.join(" ")}` : "";
      return isSelfClosing ? `<${tag}${attrStr} />` : `<${tag}${attrStr}>`;
    }
  );
}

export const ALLOWED_UPLOAD_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
]);

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export function sanitizeUploadFolder(raw?: string | null, fallback = "texpart"): string {
  if (!raw || typeof raw !== "string") return fallback;
  const cleaned = raw
    .trim()
    .replace(/\.\./g, "")
    .replace(/[^a-zA-Z0-9/_-]/g, "")
    .replace(/\/+/g, "/")
    .replace(/^\/|\/$/g, "");
  if (!cleaned.startsWith("texpart")) return fallback;
  return cleaned.slice(0, 64);
}
