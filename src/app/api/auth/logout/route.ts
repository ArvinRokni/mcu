import { NextResponse } from "next/server";
import { appOrigin } from "@/lib/pod";
import { safeRedirect } from "@/lib/redirect";
import { clearSession, sameOrigin } from "@/lib/session";

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  await clearSession();

  const url = new URL(request.url);
  const target = safeRedirect(url.searchParams.get("redirect"));
  const response = NextResponse.redirect(new URL(target, appOrigin(request)), 303);
  response.headers.set("cache-control", "no-store");
  return response;
}
