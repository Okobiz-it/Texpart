import { NextRequest, NextResponse } from "next/server";

// Public paths that do not require authentication
const PUBLIC_PATHS = [
  "/login",
  "/api/auth/login",
  "/api/auth/logout",
  "/api/auth/me",
];

// File extension patterns for static assets
const STATIC_FILE_EXTENSIONS = /\.(png|jpg|jpeg|webp|svg|gif|ico|css|js|woff|woff2|ttf|map)$/i;

function getEdgeSecret(): string | null {
  return process.env.ADMIN_AUTH_SECRET || process.env.CLOUDINARY_API_SECRET || null;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToString(input: string): string {
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  return atob(padded);
}

function timingSafeEqualStr(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function verifySessionTokenEdge(token: string | undefined): Promise<boolean> {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const secret = getEdgeSecret();
  if (!secret) return false;

  const [dataString, signature] = parts;
  if (!dataString || !signature) return false;

  try {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const mac = await crypto.subtle.sign("HMAC", key, encoder.encode(dataString));
    const expectedSignature = bytesToBase64Url(new Uint8Array(mac));

    if (!timingSafeEqualStr(signature, expectedSignature)) {
      return false;
    }

    const payload = JSON.parse(base64UrlToString(dataString));
    if (!payload?.exp || typeof payload.exp !== "number" || Date.now() > payload.exp) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // 1. Allow Next.js internals and static assets
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/static") ||
    pathname === "/favicon.ico" ||
    pathname === "/icon.png" ||
    STATIC_FILE_EXTENSIONS.test(pathname)
  ) {
    return NextResponse.next();
  }

  // 2. Allow public auth endpoints and public catalog read APIs
  if (
    PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(path + "/")) ||
    (req.method === "GET" &&
      (pathname.startsWith("/api/categories") ||
        pathname.startsWith("/api/products") ||
        pathname.startsWith("/api/hero-banners") ||
        pathname.startsWith("/api/gallery") ||
        pathname.startsWith("/api/settings")))
  ) {
    // If user already has a valid session and visits /login, redirect to dashboard
    if (pathname === "/login") {
      const sessionToken = req.cookies.get("admin_session")?.value;
      if (await verifySessionTokenEdge(sessionToken)) {
        return NextResponse.redirect(new URL("/", req.url));
      }
    }
    return NextResponse.next();
  }

  // 3. Cryptographically verify admin session cookie (prevents forged cookies)
  const sessionToken = req.cookies.get("admin_session")?.value;
  const isValid = await verifySessionTokenEdge(sessionToken);

  if (!isValid) {
    if (pathname.startsWith("/api/")) {
      const res = NextResponse.json(
        { error: "Unauthorized. Authentication required." },
        { status: 401 }
      );
      if (sessionToken) res.cookies.delete("admin_session");
      return res;
    }

    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("from", pathname);
    const res = NextResponse.redirect(loginUrl);
    if (sessionToken) res.cookies.delete("admin_session");
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
