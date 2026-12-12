import { identityOf } from "@/lib/pod";
import { readSession, sameOrigin } from "@/lib/session";
import { loadWatchState, saveWatchState } from "@/lib/watch-store";
import { emptyWatchState } from "@/lib/watch";
import { sanitizeWatchState } from "@/lib/watch-validate";

const headers = { "cache-control": "no-store" };
const MAX_BODY = 64 * 1024;

async function currentUser() {
  return readSession();
}

export async function GET() {
  const user = await currentUser();

  if (!user) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers });
  }

  try {
    const state = await loadWatchState(identityOf(user));
    return Response.json({ state }, { headers });
  } catch {
    return Response.json({ error: "pod_unavailable" }, { status: 503, headers });
  }
}

export async function PUT(request: Request) {
  if (!sameOrigin(request)) {
    return Response.json({ error: "forbidden" }, { status: 403, headers });
  }

  const user = await currentUser();

  if (!user) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers });
  }

  const length = Number(request.headers.get("content-length") ?? "0");

  if (Number.isFinite(length) && length > MAX_BODY) {
    return Response.json({ error: "payload_too_large" }, { status: 413, headers });
  }

  let body: unknown;

  try {
    const raw = await request.text();

    if (raw.length > MAX_BODY) {
      return Response.json({ error: "payload_too_large" }, { status: 413, headers });
    }

    body = JSON.parse(raw);
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400, headers });
  }

  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const state = record.state === undefined ? emptyWatchState() : sanitizeWatchState(record.state);
  const base = typeof record.base === "number" && Number.isFinite(record.base) ? record.base : -1;
  state.updatedAt = typeof state.updatedAt === "number" ? state.updatedAt : Date.now();

  try {
    const result = await saveWatchState(identityOf(user), state, base);
    return Response.json(result, { headers });
  } catch {
    return Response.json({ error: "pod_unavailable" }, { status: 503, headers });
  }
}
