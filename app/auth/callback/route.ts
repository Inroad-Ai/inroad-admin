import { NextRequest, NextResponse } from "next/server";
import { SignJWT } from "jose";

import { env } from "@/lib/env";
import { ADMIN_COOKIE_NAME, ADMIN_SESSION_MAX_AGE_SECONDS } from "@/lib/auth/constants";

function adminAppUrl(path: string): URL {
  return new URL(path, env.INROAD_ADMIN_APP_URL);
}

async function signedLoginMetadata(request: NextRequest): Promise<string> {
  // The API's peer is this Next.js server, not the browser. Sign the browser
  // user agent so session metadata stays accurate without accepting a raw,
  // client-controlled forwarding header.
  const userAgent = request.headers.get("user-agent")?.slice(0, 300) || "unknown";
  return new SignJWT({ type: "admin_login_metadata", user_agent: userAgent })
    .setProtectedHeader({ alg: "HS256" })
    .setAudience("inroad-admin-api")
    .setIssuedAt()
    .setExpirationTime("60s")
    .sign(new TextEncoder().encode(env.INROAD_ADMIN_JWT_SECRET));
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const error = request.nextUrl.searchParams.get("error");
  if (error || !code) {
    return NextResponse.redirect(
      adminAppUrl(`/login?error=${encodeURIComponent(error ?? "invalid_callback")}`),
    );
  }

  const exchange = await fetch(`${env.INROAD_ADMIN_API_URL}/admin/auth/exchange`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "X-Inroad-Admin-Login-Metadata": await signedLoginMetadata(request),
    },
    body: JSON.stringify({ code }),
    cache: "no-store",
  });
  if (!exchange.ok) {
    return NextResponse.redirect(adminAppUrl("/login?error=exchange_failed"));
  }

  const payload: unknown = await exchange.json();
  if (
    !payload ||
    typeof payload !== "object" ||
    typeof (payload as { session_token?: unknown }).session_token !== "string"
  ) {
    return NextResponse.redirect(adminAppUrl("/login?error=exchange_failed"));
  }

  // Google returns through a cross-site navigation. The admin cookie is
  // intentionally SameSite=Strict, so an immediate redirect to the protected
  // overview can arrive before the browser sends that fresh cookie. Route via
  // the ungated, same-origin completion page; it then performs the navigation
  // to the protected area without weakening the cookie policy.
  const response = NextResponse.redirect(adminAppUrl("/auth/complete"));
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: (payload as { session_token: string }).session_token,
    httpOnly: true,
    secure: !["localhost", "127.0.0.1"].includes(request.nextUrl.hostname),
    sameSite: "strict",
    path: "/",
    maxAge: ADMIN_SESSION_MAX_AGE_SECONDS,
  });
  return response;
}
