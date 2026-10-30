import { NextResponse } from "next/server";

import { env } from "@/lib/env";

export async function GET() {
  return NextResponse.redirect(`${env.INROAD_ADMIN_API_URL}/admin/auth/google/start`);
}
