import { NextRequest, NextResponse } from "next/server";
import {
  OAUTH_STATE_COOKIE,
  OAUTH_VERIFIER_COOKIE,
  generateCodeChallenge,
  generateRandomString,
  getOAuthConfig,
} from "@/lib/oauth";

export async function GET(request: NextRequest) {
  const config = getOAuthConfig(request);

  if (!config.clientId) {
    return NextResponse.json(
      { error: "Missing OAUTH_CLIENT_ID in .env.local" },
      { status: 500 }
    );
  }

  const state = generateRandomString(24);
  const codeVerifier = generateRandomString(48);
  const codeChallenge = generateCodeChallenge(codeVerifier);

  const authUrl = new URL(config.authorizeUrl);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("client_id", config.clientId);
  authUrl.searchParams.set("redirect_uri", config.redirectUri);
  authUrl.searchParams.set("scope", "openid profile email");
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("code_challenge", codeChallenge);
  authUrl.searchParams.set("code_challenge_method", "S256");

  const response = NextResponse.redirect(authUrl.toString());
  const isProd = process.env.NODE_ENV === "production";

  response.cookies.set(OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: 600,
  });

  response.cookies.set(OAUTH_VERIFIER_COOKIE, codeVerifier, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: 600,
  });

  return response;
}
