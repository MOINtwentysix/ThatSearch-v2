import crypto from "crypto";

export interface OAuthUser {
  sub: string;
  name?: string;
  email?: string;
  picture?: string;
}

export const SESSION_COOKIE_NAME = "thatsearch_session";
export const OAUTH_STATE_COOKIE = "thatsearch_oauth_state";
export const OAUTH_VERIFIER_COOKIE = "thatsearch_oauth_verifier";

export const OAUTH_URLS = {
  authorizeUrl: "https://clerk.moin26.dev/oauth/authorize",
  tokenUrl: "https://clerk.moin26.dev/oauth/token",
  userInfoUrl: "https://clerk.moin26.dev/oauth/userinfo",
} as const;

export function getAppOrigin(request: Request): string {
  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto") || "https";
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }
  return new URL(request.url).origin;
}

export function getOAuthConfig(request?: Request) {
  const origin = request
    ? getAppOrigin(request)
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000";

  return {
    clientId: process.env.OAUTH_CLIENT_ID ?? "",
    clientSecret: process.env.OAUTH_CLIENT_SECRET ?? "",
    ...OAUTH_URLS,
    redirectUri: `${origin}/api/auth/callback`,
  };
}

function getSessionSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    process.env.OAUTH_CLIENT_SECRET ||
    "dev-fallback-secret-change-in-production"
  );
}

export function generateRandomString(bytes = 32): string {
  return crypto.randomBytes(bytes).toString("base64url");
}

export function generateCodeChallenge(verifier: string): string {
  return crypto.createHash("sha256").update(verifier).digest("base64url");
}

export function signSession(user: OAuthUser): string {
  const payload = Buffer.from(JSON.stringify(user), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySession(token: string | undefined): OAuthUser | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expected);
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    return JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as OAuthUser;
  } catch {
    return null;
  }
}
