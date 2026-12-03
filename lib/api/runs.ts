import "server-only";

import { throwApiError } from "@/lib/api/admin";
import { createAdminClient } from "@/lib/api/client";
import { compactQuery, utcDateBound } from "@/lib/api/query";
import type { components } from "@/lib/api/schema";

export type AdminRunPage = components["schemas"]["AdminRunPage"];
export type AdminRunDetail = components["schemas"]["AdminRunDetail"];
export type AdminFailurePage = components["schemas"]["AdminFailurePage"];
export type AdminRun = components["schemas"]["AdminRunItem"];

export type RunFilters = {
  cursor?: string;
  kind?: string;
  status?: string;
  user_email?: string;
  from?: string;
  to?: string;
};

export async function getRuns(token: string, filters: RunFilters = {}): Promise<AdminRunPage> {
  const { from, to, ...query } = compactQuery(filters);
  const { data, error, response } = await createAdminClient(token).GET("/admin/runs", {
    params: {
      query: {
        ...query,
        from: utcDateBound(from, "start"),
        to: utcDateBound(to, "end"),
        limit: 25,
      },
    },
    cache: "no-store",
  });
  if (error || !data) throwApiError(response.status);
  return data;
}

export async function getRun(token: string, runId: string): Promise<AdminRunDetail> {
  const { data, error, response } = await createAdminClient(token).GET("/admin/runs/{run_id}", {
    params: { path: { run_id: runId } },
    cache: "no-store",
  });
  if (error || !data) throwApiError(response.status);
  return data;
}

export async function getFailures(token: string, cursor?: string): Promise<AdminFailurePage> {
  const { data, error, response } = await createAdminClient(token).GET("/admin/failures", {
    params: { query: { cursor, limit: 25 } },
    cache: "no-store",
  });
  if (error || !data) throwApiError(response.status);
  return data;
}
