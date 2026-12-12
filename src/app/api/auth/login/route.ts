import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { appOrigin, authorizeUrl, callbackUrl, podAvailable, podPkce } from "@/lib/pod";
import { safeRedirect } from "@/lib/redirect";
import { sessionAvailable, writeSsoAttempt } from "@/lib/session";

function fail(reason: string, request: Request) {
  const target = new URL("/", appOrigin(request));
  target.searchParams.set("auth", reason);
  const response = NextResponse.redirect(target, 303);
  response.headers.set("cache-control", "no-store");
  return response;
}

export async function GET(request: Request) {
  if (!sessionAvailable() || !podAvailable()) {
    return fail("unavailable", request);
  }

  const url = new URL(request.url);
  const target = safeRedirect(url.searchParams.get("redirect"));
  const redirectUri = callbackUrl(appOrigin(request));
  const state = randomBytes(24).toString("base64url");
  const verifier = podPkce() ? randomBytes(32).toString("base64url") : undefined;
  const challenge = verifier
    ? createHash("sha256").update(verifier).digest("base64url")
    : undefined;

  try {
    await writeSsoAttempt({
      state,
      target,
      redirectUri,
      ...(verifier ? { verifier } : {}),
    });

    const response = NextResponse.redirect(
      authorizeUrl({ redirectUri, state, codeChallenge: challenge }),
      303,
    );
    response.headers.set("cache-control", "no-store");
    response.headers.set("referrer-policy", "no-referrer");
    return response;
  } catch {
    return fail("unavailable", request);
  }
}
