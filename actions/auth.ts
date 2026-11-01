"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { env } from "@/lib/env";
import { ADMIN_COOKIE_NAME } from "@/lib/auth/constants";

export async function logoutAction() {
  const token = (await cookies()).get(ADMIN_COOKIE_NAME)?.value;
  if (token) {
    const response = await fetch(`${env.INROAD_ADMIN_API_URL}/admin/auth/logout`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!response.ok && response.status !== 401) {
      throw new Error("Admin session revocation failed. Please try again.");
    }
  }
  (await cookies()).delete(ADMIN_COOKIE_NAME);
  redirect("/login");
}
