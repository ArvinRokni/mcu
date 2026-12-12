import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { safeRedirect } from "@/lib/redirect";
import { appOrigin, exchangeCode, fetchProfile } from "@/lib/pod";
import {
  clearSsoAttempt,
  clearSession,
  readSsoAttempt,
  writeSession,
} from "@/lib/session";

interface SsoAttempt {
  state: string;
  target: string;
  redirectUri: string;
  verifier?: string;
}

function matches(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);

  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const attempt = await readSsoAttempt<SsoAttempt>();
  const target = safeRedirect(attempt?.target);
  const origin = appOrigin(request);

  const finish = async (reason?: string) => {
    await clearSsoAttempt();

    if (reason) {
      await clearSession();
    }

    const destination = new URL(target, origin);

    if (reason) {
      destination.searchParams.set("auth", reason);
    }

    const response = NextResponse.redirect(destination, 303);
    response.headers.set("cache-control", "no-store");
    response.headers.set("referrer-policy", "no-referrer");
    return response;
  };

  const state = url.searchParams.get("state");
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");

  if (!attempt || typeof attempt.state !== "string" || !state || !matches(state, attempt.state)) {
    return finish("failed");
  }

  if (error === "access_denied") {
    return finish("cancelled");
  }

  if (error || !code) {
    return finish("failed");
  }

  try {
    const { accessToken } = await exchangeCode({
      code,
      redirectUri: attempt.redirectUri,
      codeVerifier: attempt.verifier,
    });
    const profile = await fetchProfile(accessToken);
    await writeSession(profile);
    return finish();
  } catch {
    return finish("failed");
  }
}
