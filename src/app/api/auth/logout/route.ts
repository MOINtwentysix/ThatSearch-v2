import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, getAppOrigin } from "@/lib/oauth";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(SESSION_COOKIE_NAME);
  return response;
}

export async function GET(request: NextRequest) {
  const appOrigin = getAppOrigin(request);
  const response = NextResponse.redirect(`${appOrigin}/`);
  response.cookies.delete(SESSION_COOKIE_NAME);
  return response;
}
