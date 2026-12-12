import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { PodProfile } from "@/lib/pod";

export const SESSION_COOKIE = "mcu_session";
export const SSO_COOKIE = "mcu_sso";

const SESSION_MAX_AGE = 60 * 60 * 24 * 30;

export interface SessionUser {
  id: string;
  name: string;
  username?: string;
  picture?: string;
}

function secret(): string | null {
  const value = process.env.AUTH_SECRET?.trim();
  return value && value.length >= 32 ? value : null;
}

export function sessionAvailable(): boolean {
  return secret() !== null;
}

function encode(value: Buffer | string): string {
  return Buffer.from(value).toString("base64url");
}

export function signPayload(payload: Record<string, unknown>, maxAgeSeconds: number): string | null {
  const key = secret();

  if (!key) {
    return null;
  }

  const now = Math.floor(Date.now() / 1000);
  const body = encode(JSON.stringify({ ...payload, iat: now, exp: now + maxAgeSeconds }));
  const signature = createHmac("sha256", key).update(body).digest("base64url");

  return `${body}.${signature}`;
}

export function verifyPayload<T>(token: string | undefined, maxAgeSeconds: number): T | null {
  const key = secret();

  if (!key || !token) {
    return null;
  }

  const [body, signature] = token.split(".");

  if (!body || !signature) {
    return null;
  }

  const expected = createHmac("sha256", key).update(body).digest();
  let provided: Buffer;

  try {
    provided = Buffer.from(signature, "base64url");
  } catch {
    return null;
  }

  if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) {
    return null;
  }

  let payload: Record<string, unknown>;

  try {
    payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
  } catch {
    return null;
  }

  const issuedAt = payload.iat;
  const expiresAt = payload.exp;
  const now = Math.floor(Date.now() / 1000);

  if (typeof issuedAt !== "number" || typeof expiresAt !== "number" || expiresAt <= now) {
    return null;
  }

  if (now - issuedAt > maxAgeSeconds) {
    return null;
  }

  return payload as T;
}

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

export async function readSession(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const payload = verifyPayload<{ user?: SessionUser }>(token, SESSION_MAX_AGE);
  const user = payload?.user;

  if (!user || typeof user.id !== "string" || !/^[A-Za-z0-9_.@-]{1,140}$/.test(user.id)) {
    return null;
  }

  return {
    id: user.id,
    name: typeof user.name === "string" ? user.name : "حساب پاد",
    ...(typeof user.username === "string" ? { username: user.username } : {}),
    ...(typeof user.picture === "string" ? { picture: user.picture } : {}),
  };
}

export async function writeSession(user: PodProfile): Promise<void> {
  const token = signPayload(
    {
      user: {
        id: user.id,
        name: user.name,
        ...(user.username ? { username: user.username } : {}),
        ...(user.picture ? { picture: user.picture } : {}),
      } satisfies SessionUser,
    },
    SESSION_MAX_AGE,
  );

  if (!token) {
    throw new Error("AUTH_SECRET is not configured");
  }

  (await cookies()).set(SESSION_COOKIE, token, cookieOptions(SESSION_MAX_AGE));
}

export async function clearSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function readSsoAttempt<T>(): Promise<T | null> {
  const token = (await cookies()).get(SSO_COOKIE)?.value;
  return verifyPayload<T>(token, 15 * 60);
}

export async function writeSsoAttempt(payload: Record<string, unknown>): Promise<void> {
  const token = signPayload(payload, 15 * 60);

  if (!token) {
    throw new Error("AUTH_SECRET is not configured");
  }

  (await cookies()).set(SSO_COOKIE, token, cookieOptions(15 * 60));
}

export async function clearSsoAttempt(): Promise<void> {
  (await cookies()).delete(SSO_COOKIE);
}

/** Rejects cross-site form posts. The browser always sends Origin on POST/PUT. */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");

  if (!origin) {
    return false;
  }

  const configured = process.env.APP_ORIGIN?.trim().replace(/\/+$/, "");

  if (configured) {
    return origin.replace(/\/+$/, "") === configured;
  }

  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto") ?? "https";

  if (forwardedHost) {
    return origin === `${forwardedProto}://${forwardedHost}`;
  }

  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}
