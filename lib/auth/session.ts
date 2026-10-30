import "server-only";

import { jwtVerify } from "jose";
import { cookies } from "next/headers";

import { env } from "@/lib/env";

import { ADMIN_COOKIE_NAME } from "./constants";

const secret = new TextEncoder().encode(env.INROAD_ADMIN_JWT_SECRET);

export async function getAdminSessionToken(): Promise<string | null> {
  const token = (await cookies()).get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret, {
      audience: "inroad-admin",
    });
    return payload.type === "admin_session" ? token : null;
  } catch {
    return null;
  }
}
