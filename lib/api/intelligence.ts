import "server-only";

import { throwApiError } from "@/lib/api/admin";
import { createAdminClient } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

export type AdminFeed = components["schemas"]["AdminFeed"];

export async function getIntelStats(token: string) {
  const { data, error, response } = await createAdminClient(token).GET(
    "/admin/intelligence/stats",
    {
      cache: "no-store",
    },
  );
  if (error || !data) throwApiError(response.status);
  return data;
}

export async function getIntelFeed(token: string, userId: string): Promise<AdminFeed> {
  const { data, error, response } = await createAdminClient(token).GET(
    "/admin/intelligence/users/{user_id}/feed",
    {
      params: { path: { user_id: userId } },
      cache: "no-store",
    },
  );
  if (error || !data) throwApiError(response.status);
  return data;
}
