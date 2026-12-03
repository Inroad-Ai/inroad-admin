import "server-only";

import { throwApiError } from "@/lib/api/admin";
import { createAdminClient } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

export type HealthSample = components["schemas"]["AdminHealthSample"];
export type HealthHistory = components["schemas"]["AdminHealthHistory"];
export type Queue = components["schemas"]["AdminQueueStatus"];

export async function getHealth(token: string): Promise<HealthSample[]> {
  const { data, error, response } = await createAdminClient(token).GET("/admin/health", {
    cache: "no-store",
  });
  if (error || !data) throwApiError(response.status);
  return data;
}

export async function getHealthHistory(
  token: string,
  service: string,
  range: "24h" | "7d" | "30d" = "24h",
): Promise<HealthHistory> {
  const { data, error, response } = await createAdminClient(token).GET("/admin/health/history", {
    params: { query: { service, range } },
    cache: "no-store",
  });
  if (error || !data) throwApiError(response.status);
  return data;
}

export async function getQueues(token: string): Promise<Queue[]> {
  const { data, error, response } = await createAdminClient(token).GET("/admin/queues", {
    cache: "no-store",
  });
  if (error || !data) throwApiError(response.status);
  return data;
}
