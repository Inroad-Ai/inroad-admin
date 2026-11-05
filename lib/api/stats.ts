import "server-only";

import { AdminApiError } from "@/lib/api/admin";
import { createAdminClient } from "@/lib/api/client";
import type {
  AdminStatsFunnel,
  AdminStatsOverview,
  AdminStatsRange,
  AdminStatsTimeseries,
} from "@/lib/types/stats";

export type {
  AdminStatsFunnel,
  AdminStatsOverview,
  AdminStatsRange,
  AdminStatsTimeseries,
} from "@/lib/types/stats";

function reject(status: number): never {
  throw new AdminApiError(status, "The admin service could not load platform statistics.");
}

export async function getOverview(
  token: string,
  range: AdminStatsRange,
): Promise<AdminStatsOverview> {
  const { data, error, response } = await createAdminClient(token).GET("/admin/stats/overview", {
    params: { query: { range } },
    cache: "no-store",
  });
  if (error || !data) reject(response.status);
  return data;
}

export async function getTimeseries(
  token: string,
  metric: "signups" | "research_runs" | "pipeline_outcomes",
  range: AdminStatsRange,
  bucket: "day" | "week",
): Promise<AdminStatsTimeseries> {
  const { data, error, response } = await createAdminClient(token).GET("/admin/stats/timeseries", {
    params: { query: { metric, range, bucket } },
    cache: "no-store",
  });
  if (error || !data) reject(response.status);
  return data;
}

export async function getFunnel(token: string, range: AdminStatsRange): Promise<AdminStatsFunnel> {
  const { data, error, response } = await createAdminClient(token).GET("/admin/stats/funnel", {
    params: { query: { range } },
    cache: "no-store",
  });
  if (error || !data) reject(response.status);
  return data;
}
