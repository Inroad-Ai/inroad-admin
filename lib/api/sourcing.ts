import "server-only";

import { throwApiError } from "@/lib/api/admin";
import { createAdminClient } from "@/lib/api/client";
import { compactQuery } from "@/lib/api/query";

export async function getSourcingStats(token: string, range: "7d" | "30d" | "90d" = "30d") {
  const { data, error, response } = await createAdminClient(token).GET("/admin/sourcing/stats", {
    params: { query: { range } },
    cache: "no-store",
  });
  if (error || !data) throwApiError(response.status);
  return data;
}

export async function getSourcingSources(
  token: string,
  query: { provider?: string; failing?: boolean; cursor?: string; limit?: number } = {},
) {
  const { data, error, response } = await createAdminClient(token).GET("/admin/sourcing/sources", {
    params: { query: compactQuery(query) },
    cache: "no-store",
  });
  if (error || !data) throwApiError(response.status);
  return data;
}
