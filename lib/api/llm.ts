import "server-only";

import { AdminApiError } from "@/lib/api/admin";
import { createAdminClient } from "@/lib/api/client";
import type { AdminLLMUsageOverview } from "@/lib/types/llm";
import type { AdminStatsRange } from "@/lib/types/stats";

export async function getLLMUsage(
  token: string,
  range: AdminStatsRange,
): Promise<AdminLLMUsageOverview> {
  const { data, error, response } = await createAdminClient(token).GET("/admin/llm/usage", {
    params: { query: { range } },
    cache: "no-store",
  });
  if (error || !data) {
    throw new AdminApiError(response.status, "The admin service could not load LLM usage.");
  }
  return data;
}
