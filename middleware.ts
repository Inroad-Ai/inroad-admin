import { jwtVerify } from "jose";
import { NextResponse, type NextRequest } from "next/server";

import { ADMIN_COOKIE_NAME } from "@/lib/auth/constants";
import { middlewareEnv } from "@/lib/middleware-env";

const GATED_PREFIXES = ["/"];
const UNGATED_PREFIXES = ["/login", "/auth", "/api"];
const secret = new TextEncoder().encode(middlewareEnv.INROAD_ADMIN_JWT_SECRET);

function nextWithContentSecurityPolicy(request: NextRequest) {
  const nonce = crypto.randomUUID().replaceAll("-", "");
  // Next's development compiler evaluates its hot-reload bundles. Production
  // keeps the nonce-only policy below; allowing eval there would weaken the
  // admin application's XSS defence.
  const developmentEval = process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "";
  const policy = [
    "default-src 'self'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "img-src 'self' data:",
    "style-src 'self' 'unsafe-inline'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${developmentEval}`,
    "connect-src 'self'",
  ].join("; ");
  const requestHeaders = new Headers(request.headers);
  // Next reads this request header to attach the nonce to its framework
  // scripts. The same policy is then sent to the browser on the response.
  requestHeaders.set("content-security-policy", policy);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", policy);
  return response;
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (UNGATED_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return nextWithContentSecurityPolicy(request);
  }
  if (!GATED_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return nextWithContentSecurityPolicy(request);
  }
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return NextResponse.redirect(new URL("/login", request.url));
  try {
    const { payload } = await jwtVerify(token, secret, { audience: "inroad-admin" });
    if (payload.type !== "admin_session") throw new Error("wrong token type");
    return nextWithContentSecurityPolicy(request);
  } catch {
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete(ADMIN_COOKIE_NAME);
    return response;
  }
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
