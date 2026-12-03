import "server-only";

import { AdminApiError } from "@/lib/api/admin";
import { createAdminClient } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

export type AdminListPage = components["schemas"]["AdminListPage"];

export async function getAdmins(token: string, cursor?: string): Promise<AdminListPage> {
  const { data, error, response } = await createAdminClient(token).GET("/admin/admins", {
    params: { query: { cursor } },
    cache: "no-store",
  });
  if (error || !data)
    throw new AdminApiError(response.status, "Administrators could not be loaded.");
  return data;
}
