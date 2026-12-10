import crypto from "crypto";
import { cookies } from "next/headers";
import { getRepository } from "@/lib/storage";

const PHOTOGRAPHER_COOKIE = "pose_atelier_session";
const PIN_COOKIE_PREFIX = "pose_atelier_pin_";

function getSessionSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "pose-atelier-local-dev-secret-change-in-production"
  );
}

function signToken(payload: string): string {
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

function verifySignedToken(token: string | undefined, expectedPrefix: string): boolean {
  if (!token) return false;
  const lastDot = token.lastIndexOf(".");
  if (lastDot === -1) return false;
  const payload = token.slice(0, lastDot);
  const sig = token.slice(lastDot + 1);
  if (!payload.startsWith(expectedPrefix)) return false;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("hex");

  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expectedBuf);
}

export function getEffectiveStudioPassword(settingsPassword: string): string {
  if (process.env.STUDIO_PASSWORD && process.env.STUDIO_PASSWORD.trim().length > 0) {
    return process.env.STUDIO_PASSWORD.trim();
  }
  return settingsPassword || "studio1234";
}

export async function verifyStudioPassword(input: string): Promise<boolean> {
  const trimmedInput = input.trim();
  let expected: string;

  if (process.env.STUDIO_PASSWORD && process.env.STUDIO_PASSWORD.trim().length > 0) {
    expected = process.env.STUDIO_PASSWORD.trim();
  } else {
    const repo = getRepository();
    const settings = await repo.getSettings();
    expected = settings.dashboardPassword || "studio1234";
  }

  const a = Buffer.from(trimmedInput, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function setPhotographerSession(): Promise<void> {
  const cookieStore = await cookies();
  const value = signToken(`studio:${Date.now()}`);
  cookieStore.set(PHOTOGRAPHER_COOKIE, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
}

export async function clearPhotographerSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(PHOTOGRAPHER_COOKIE);
}

export async function isPhotographerAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(PHOTOGRAPHER_COOKIE)?.value;
  return verifySignedToken(token, "studio:");
}

export async function setClientPinCookie(shootId: string, pinCode: string): Promise<void> {
  const cookieStore = await cookies();
  const pinHash = crypto.createHash("sha256").update(pinCode).digest("hex").slice(0, 12);
  const value = signToken(`pin:${shootId}:${pinHash}`);
  cookieStore.set(`${PIN_COOKIE_PREFIX}${shootId}`, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14, // 14 days
  });
}

export async function isClientPinVerified(shootId: string, pinCode: string | null): Promise<boolean> {
  if (!pinCode || pinCode.trim() === "") return true;
  const cookieStore = await cookies();
  const token = cookieStore.get(`${PIN_COOKIE_PREFIX}${shootId}`)?.value;
  const pinHash = crypto.createHash("sha256").update(pinCode.trim()).digest("hex").slice(0, 12);
  return verifySignedToken(token, `pin:${shootId}:${pinHash}`);
}
