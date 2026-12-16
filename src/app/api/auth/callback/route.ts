import { NextRequest, NextResponse } from "next/server";
import {
  OAUTH_STATE_COOKIE,
  OAUTH_VERIFIER_COOKIE,
  SESSION_COOKIE_NAME,
  getAppOrigin,
  getOAuthConfig,
  signSession,
  type OAuthUser,
} from "@/lib/oauth";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const oauthError = searchParams.get("error");

  const appOrigin = getAppOrigin(request);

  if (oauthError) {
    return NextResponse.redirect(
      `${appOrigin}/?auth_error=${encodeURIComponent(oauthError)}`
    );
  }

  const storedState = request.cookies.get(OAUTH_STATE_COOKIE)?.value;
  const codeVerifier = request.cookies.get(OAUTH_VERIFIER_COOKIE)?.value;

  if (!code || !state || !storedState || state !== storedState || !codeVerifier) {
    return NextResponse.redirect(`${appOrigin}/?auth_error=invalid_state`);
  }

  const config = getOAuthConfig(request);

  try {
    const tokenBody = new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: config.redirectUri,
      client_id: config.clientId,
      code_verifier: codeVerifier,
    });

    if (config.clientSecret) {
      tokenBody.set("client_secret", config.clientSecret);
    }

    const tokenRes = await fetch(config.tokenUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: tokenBody.toString(),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(`${appOrigin}/?auth_error=token_exchange_failed`);
    }

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      return NextResponse.redirect(`${appOrigin}/?auth_error=missing_access_token`);
    }

    const userRes = await fetch(config.userInfoUrl, {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
      },
    });

    if (!userRes.ok) {
      return NextResponse.redirect(`${appOrigin}/?auth_error=userinfo_failed`);
    }

    const profile = (await userRes.json()) as {
      sub?: string;
      name?: string;
      given_name?: string;
      family_name?: string;
      preferred_username?: string;
      email?: string;
      picture?: string;
    };

    const user: OAuthUser = {
      sub: profile.sub || "user",
      name:
        profile.name ||
        [profile.given_name, profile.family_name].filter(Boolean).join(" ") ||
        profile.preferred_username ||
        profile.email,
      email: profile.email,
      picture: profile.picture,
    };

    const sessionToken = signSession(user);
    const response = NextResponse.redirect(`${appOrigin}/`);
    const isProd = process.env.NODE_ENV === "production";

    response.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: isProd,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    response.cookies.delete(OAUTH_STATE_COOKIE);
    response.cookies.delete(OAUTH_VERIFIER_COOKIE);

    return response;
  } catch {
    return NextResponse.redirect(`${appOrigin}/?auth_error=oauth_exception`);
  }
}
