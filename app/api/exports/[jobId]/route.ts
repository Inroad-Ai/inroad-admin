import { NextRequest } from "next/server";
import { z } from "zod";

import { getAdminSessionToken } from "@/lib/auth/session";
import { env } from "@/lib/env";

export async function POST(request: NextRequest, context: { params: Promise<{ jobId: string }> }) {
  const { jobId } = await context.params;
  const token = request.nextUrl.searchParams.get("token");
  if (!z.string().uuid().safeParse(jobId).success || !token || token.length < 20) {
    return Response.json({ error: "Invalid export link." }, { status: 400 });
  }
  const session = await getAdminSessionToken();
  if (!session) return Response.json({ error: "Session expired." }, { status: 401 });
  const upstream = await fetch(
    `${env.INROAD_ADMIN_API_URL}/admin/exports/${jobId}/download?token=${encodeURIComponent(token)}`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${session}` },
      cache: "no-store",
      redirect: "manual",
    },
  );
  if (!upstream.ok) {
    return Response.json(
      {
        error: upstream.status === 410 ? "Export link expired or already used." : "Export failed.",
      },
      { status: upstream.status },
    );
  }
  return new Response(await upstream.arrayBuffer(), {
    status: 200,
    headers: {
      "Content-Type": upstream.headers.get("content-type") || "application/pdf",
      "Content-Disposition": upstream.headers.get("content-disposition") || "attachment",
      "Cache-Control": "no-store, private",
      Pragma: "no-cache",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
