import crypto from "crypto";
import { NextRequest } from "next/server";

export function getAdminEmail(): string {
  return (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
}

function getAdminPassword(): string {
  return (process.env.ADMIN_PASSWORD || "").trim();
}

function getAuthSecret(): string {
  const secret = process.env.ADMIN_AUTH_SECRET || process.env.CLOUDINARY_API_SECRET;
  if (!secret) {
    throw new Error(
      "ADMIN_AUTH_SECRET is not configured. Please define ADMIN_AUTH_SECRET in .env.local."
    );
  }
  return secret;
}

export interface AdminSession {
  email: string;
  role: string;
  name: string;
  exp: number; // Unix timestamp in ms
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Creates a cryptographically signed session token.
 */
export function createSessionToken(
  payload: Omit<AdminSession, "exp">,
  expiresInDays: number = 7
): string {
  const exp = Date.now() + expiresInDays * 24 * 60 * 60 * 1000;
  const fullPayload: AdminSession = { ...payload, exp };

  const dataString = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", getAuthSecret())
    .update(dataString)
    .digest("base64url");

  return `${dataString}.${signature}`;
}

/**
 * Verifies and parses a signed session token.
 * Returns null if token is invalid or expired.
 */
export function verifySessionToken(token: string | null | undefined): AdminSession | null {
  if (!token || typeof token !== "string") return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [dataString, signature] = parts;

  let expectedSignature: string;
  try {
    expectedSignature = crypto
      .createHmac("sha256", getAuthSecret())
      .update(dataString)
      .digest("base64url");
  } catch {
    return null;
  }

  // Constant-time comparison to prevent timing attacks
  if (!timingSafeStringEqual(signature, expectedSignature)) {
    return null;
  }

  try {
    const payload: AdminSession = JSON.parse(
      Buffer.from(dataString, "base64url").toString("utf8")
    );

    if (!payload.exp || Date.now() > payload.exp) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

/**
 * Validates admin credentials strictly against environment variables
 * using constant-time comparison.
 */
export function validateAdminCredentials(email?: string, password?: string): boolean {
  if (!email || !password) return false;

  const configuredEmail = getAdminEmail();
  const configuredPassword = getAdminPassword();
  if (!configuredEmail || !configuredPassword) {
    return false;
  }

  const cleanEmail = email.trim().toLowerCase();
  const cleanPassword = password.trim();

  const emailMatch = timingSafeStringEqual(cleanEmail, configuredEmail);
  const passwordMatch = timingSafeStringEqual(cleanPassword, configuredPassword);

  return emailMatch && passwordMatch;
}

/**
 * Extracts and verifies the admin session from a NextRequest.
 */
export function getAdminSessionFromRequest(req: NextRequest): AdminSession | null {
  const token = req.cookies.get("admin_session")?.value;
  return verifySessionToken(token);
}
