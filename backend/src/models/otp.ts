import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

export const SESSION_LIFETIME_MS = 8 * 60 * 60 * 1000;

export function createOtp(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, "0");
}

export function hashOtp(email: string, code: string, secret: string): string {
  return createHmac("sha256", secret).update(`${email}:${code}`).digest("hex");
}

export function matchesOtp(email: string, code: string, storedHash: string, secret: string): boolean {
  const actual = Buffer.from(hashOtp(email, code, secret), "hex");
  const expected = Buffer.from(storedHash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isAllowedEmail(email: string): boolean {
  const domains = (process.env.ALLOWED_EMAIL_DOMAINS || "hcmut.edu.vn")
    .split(",")
    .map((domain) => domain.trim().replace(/^@/, "").toLowerCase())
    .filter(Boolean);
  return domains.includes(email.split("@")[1]);
}

export function authSecret(name: "OTP_SECRET" | "JWT_SECRET"): string {
  const value = process.env[name];
  if (!value || value.length < 32 || value.startsWith("replace-with-")) {
    throw new Error(`${name} must be configured with at least 32 random characters`);
  }
  return value;
}

export function positiveLimit(name: string, fallback: number): number {
  const value = Number(process.env[name]);
  return Number.isSafeInteger(value) && value > 0 ? value : fallback;
}
