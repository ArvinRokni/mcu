// Pod SSO endpoints are configured through environment variables; see .env.example.

const REQUEST_TIMEOUT = 10_000;

export type PodIdentity = { value: string; type: "id" | "username" };

export interface PodProfile {
  id: string;
  username?: string;
  name: string;
  picture?: string;
}

export class PodError extends Error {
  readonly status: number;

  constructor(message: string, status = 502) {
    super(message);
    this.name = "PodError";
    this.status = status;
  }
}

interface PodConfig {
  clientId: string;
  clientSecret: string;
  scope?: string;
  authorize: URL;
  token: URL;
  userApi: URL;
  pkce: boolean;
}

function text(value: string | null | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function serviceUrl(address: string | undefined): URL | null {
  if (!address) {
    return null;
  }

  try {
    const url = new URL(address);
    const localHttp =
      process.env.NODE_ENV !== "production" &&
      url.protocol === "http:" &&
      (url.hostname === "localhost" || url.hostname === "127.0.0.1");

    if (url.protocol !== "https:" && !localHttp) {
      return null;
    }

    if (url.username || url.password || url.hash) {
      return null;
    }

    return url;
  } catch {
    return null;
  }
}

function config(): PodConfig | null {
  const publicBase = text(process.env.POD_SSO_PUBLIC_URL)?.replace(/\/+$/, "");
  const internalBase = (text(process.env.POD_SSO_INTERNAL_URL) ?? publicBase)?.replace(/\/+$/, "");
  const clientId = text(process.env.POD_SSO_CLIENT_ID);
  const clientSecret = text(process.env.POD_SSO_CLIENT_SECRET);

  if (!publicBase || !internalBase || !clientId || !clientSecret) {
    return null;
  }

  const authorize = serviceUrl(text(process.env.POD_SSO_AUTHORIZE_URL) ?? `${publicBase}/oauth2/authorize/`);
  const token = serviceUrl(text(process.env.POD_SSO_TOKEN_URL) ?? `${internalBase}/oauth2/token`);
  const userApi = serviceUrl(text(process.env.POD_SSO_USERINFO_URL) ?? `${internalBase}/users`);

  if (!authorize || !token || !userApi) {
    return null;
  }

  return {
    clientId,
    clientSecret,
    scope: text(process.env.POD_SSO_SCOPE),
    authorize,
    token,
    userApi,
    pkce: process.env.POD_SSO_PKCE === "1",
  };
}

export function podAvailable(): boolean {
  return config() !== null;
}

export function podPkce(): boolean {
  return config()?.pkce ?? false;
}

/** Public origin of this app, used to build the OAuth redirect URI. */
export function appOrigin(request: Request): string {
  const configured = configuredOrigin();

  if (configured) {
    return configured;
  }

  if (process.env.APP_ORIGIN?.trim()) {
    // A quote or a typo in APP_ORIGIN silently produced an OAuth redirect URI
    // that Pod rejects, so say it out loud and fall back to this request.
    console.warn(
      `APP_ORIGIN is not a valid origin (${JSON.stringify(process.env.APP_ORIGIN)}); falling back to the request origin.`,
    );
  }

  const forwardedHost = text(request.headers.get("x-forwarded-host"));
  const forwardedProto = text(request.headers.get("x-forwarded-proto"));

  if (forwardedHost) {
    return `${forwardedProto ?? "https"}://${forwardedHost}`;
  }

  return new URL(request.url).origin;
}

/**
 * APP_ORIGIN as a bare origin, or null when it is unset or malformed. Stray
 * wrapping quotes and trailing slashes are tolerated; anything that is not a
 * plain http(s) origin is rejected so it cannot end up in a redirect URI.
 */
export function configuredOrigin(): string | null {
  const raw = process.env.APP_ORIGIN?.trim();

  if (!raw) {
    return null;
  }

  const candidate = raw.replace(/^["']+|["']+$/g, "").replace(/\/+$/, "");

  try {
    const url = new URL(candidate);

    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }

    return url.origin;
  } catch {
    return null;
  }
}

function basicHeader(current: PodConfig): string {
  return `Basic ${Buffer.from(`${current.clientId}:${current.clientSecret}`).toString("base64")}`;
}

async function request(url: URL, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT),
      ...init,
    });
  } catch {
    throw new PodError("Pod is unreachable", 503);
  }
}

/**
 * Pod compares `redirect_uri` with the address registered for the client as a
 * literal string and does not decode the query string; a percent-encoded value
 * is rejected with "Redirect URI معتبر نمی باشد". `:` and `/` are legal inside
 * a query, so the value can travel as written. Query strings, fragments and
 * credentials are refused here, which is the only way a raw value could end the
 * parameter early or append parameters of its own.
 */
function plainRedirect(value: string): string | null {
  try {
    const url = new URL(value);

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return null;
    }

    if (url.search || url.hash || url.username || url.password) {
      return null;
    }

    return `${url.origin}${url.pathname}`;
  } catch {
    return null;
  }
}

export function authorizeUrl(options: {
  redirectUri: string;
  state: string;
  codeChallenge?: string;
}): string {
  const current = config();

  if (!current) {
    throw new PodError("Pod SSO is not configured", 503);
  }

  const redirect = plainRedirect(options.redirectUri);

  if (!redirect) {
    throw new PodError("Pod SSO received an unusable redirect URI", 503);
  }

  const url = new URL(current.authorize);
  url.searchParams.delete("redirect_uri");
  url.searchParams.set("response_type", "code");
  url.searchParams.set("client_id", current.clientId);
  url.searchParams.set("state", options.state);

  if (current.scope) {
    url.searchParams.set("scope", current.scope);
  }

  if (options.codeChallenge) {
    url.searchParams.set("code_challenge_method", "S256");
    url.searchParams.set("code_challenge", options.codeChallenge);
  }

  const rest = url.searchParams.toString();

  return `${url.origin}${url.pathname}?redirect_uri=${redirect}${rest ? `&${rest}` : ""}`;
}

export async function exchangeCode(options: {
  code: string;
  redirectUri: string;
  codeVerifier?: string;
}): Promise<{ accessToken: string }> {
  const current = config();

  if (!current) {
    throw new PodError("Pod SSO is not configured", 503);
  }

  const form = new URLSearchParams({
    grant_type: "authorization_code",
    code: options.code,
    redirect_uri: options.redirectUri,
  });

  if (options.codeVerifier) {
    form.set("code_verifier", options.codeVerifier);
  }

  // Production Pod (accounts.pod.ir) rejects query-only token requests with
  // invalid_param; the parameters must be form-encoded in the body.
  const response = await request(current.token, {
    method: "POST",
    headers: {
      authorization: basicHeader(current),
      accept: "application/json",
      "accept-language": "fa-IR",
      "content-type": "application/x-www-form-urlencoded",
    },
    body: form.toString(),
  });

  if (!response.ok) {
    throw new PodError("Pod rejected the authorization code", 502);
  }

  const payload = (await response.json().catch(() => null)) as { access_token?: unknown } | null;
  const accessToken = payload?.access_token;

  if (typeof accessToken !== "string" || !/^[A-Za-z0-9._~+/=-]{8,8192}$/.test(accessToken)) {
    throw new PodError("Pod returned an invalid token", 502);
  }

  return { accessToken };
}

function accountText(value: unknown, limit = 140): string {
  return typeof value === "string" ? value.trim().slice(0, limit) : "";
}

export function profileFromPayload(payload: unknown): PodProfile | null {
  const info = (payload as { result?: unknown })?.result ?? payload;

  if (!info || typeof info !== "object" || Array.isArray(info)) {
    return null;
  }

  const record = info as Record<string, unknown>;
  const rawId = record.sub ?? record.id;
  const id =
    typeof rawId === "number" && Number.isInteger(rawId)
      ? String(rawId)
      : accountText(rawId, 140);

  if (!/^[A-Za-z0-9_.@-]{1,140}$/.test(id)) {
    return null;
  }

  const username = accountText(record.preferred_username) || accountText(record.username);
  const fullName = [record.given_name, record.family_name]
    .map((part) => accountText(part))
    .filter(Boolean)
    .join(" ");
  const name =
    fullName ||
    accountText(record.name) ||
    accountText(record.nickname) ||
    username ||
    "حساب پاد";

  let picture: string | undefined;

  try {
    const url = new URL(accountText(record.picture) || accountText(record.avatar));

    if (url.protocol === "https:" && !url.username && !url.password) {
      picture = url.href;
    }
  } catch {
    // Accounts without a usable picture fall back to initials.
  }

  return { id, ...(username ? { username } : {}), name, ...(picture ? { picture } : {}) };
}

export async function fetchProfile(accessToken: string): Promise<PodProfile> {
  const current = config();

  if (!current) {
    throw new PodError("Pod SSO is not configured", 503);
  }

  const response = await request(current.userApi, {
    headers: {
      authorization: `Bearer ${accessToken}`,
      accept: "application/json",
      "accept-language": "fa-IR",
    },
  });

  if (!response.ok) {
    throw new PodError("Pod did not accept the access token", 502);
  }

  const profile = profileFromPayload(await response.json().catch(() => null));

  if (!profile) {
    throw new PodError("Pod returned an incomplete profile", 502);
  }

  return profile;
}

export function identityOf(profile: { id: string; username?: string }): PodIdentity {
  if (/^\d{1,32}$/.test(profile.id)) {
    return { value: profile.id, type: "id" };
  }

  return { value: profile.username ?? profile.id, type: "username" };
}

function userUrl(current: PodConfig, identity: PodIdentity): URL {
  const base = current.userApi.href.replace(/\/+$/, "");
  const url = new URL(`${base}/${encodeURIComponent(identity.value)}`);
  url.searchParams.set("identityType", identity.type);
  return url;
}

async function readMetadataDocument(identity: PodIdentity): Promise<Record<string, unknown>> {
  const current = config();

  if (!current) {
    throw new PodError("Pod SSO is not configured", 503);
  }

  const response = await request(userUrl(current, identity), {
    headers: {
      authorization: basicHeader(current),
      accept: "application/json",
      "accept-language": "fa-IR",
    },
  });

  if (response.status === 404) {
    return {};
  }

  if (!response.ok) {
    throw new PodError("Pod did not return the account metadata", 502);
  }

  const payload = (await response.json().catch(() => null)) as Record<string, unknown> | null;
  const info = (payload?.result ?? payload) as Record<string, unknown> | null;
  const raw = info?.client_metadata;

  if (raw && typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : {};
    } catch {
      return {};
    }
  }

  return raw && typeof raw === "object" && !Array.isArray(raw)
    ? (raw as Record<string, unknown>)
    : {};
}

export async function readClientMetadata(identity: PodIdentity): Promise<Record<string, unknown>> {
  return readMetadataDocument(identity);
}

/**
 * Pod replaces the whole `client_metadata` value, so callers must merge before
 * writing. The field is sent both as a query parameter and form-encoded in the
 * body: the sandbox build reads it from the query, while the production token
 * endpoint already requires form parameters, so both transports are covered
 * and the watchlist stays well below URL limits.
 */
export async function writeClientMetadata(
  identity: PodIdentity,
  metadata: Record<string, unknown>,
): Promise<void> {
  const current = config();

  if (!current) {
    throw new PodError("Pod SSO is not configured", 503);
  }

  const document = JSON.stringify(metadata);
  const url = userUrl(current, identity);
  url.searchParams.set("client_metadata", document);

  const response = await request(url, {
    method: "POST",
    headers: {
      authorization: basicHeader(current),
      accept: "application/json",
      "accept-language": "fa-IR",
      "content-type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ client_metadata: document }).toString(),
  });

  if (!response.ok) {
    throw new PodError("Pod did not save the account metadata", 502);
  }
}

export function callbackUrl(origin: string): string {
  return `${origin.replace(/\/+$/, "")}/auth/callback`;
}
