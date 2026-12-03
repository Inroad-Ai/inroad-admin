import "server-only";

import { AdminApiError } from "@/lib/api/admin";
import { createAdminClient } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

export type AdminJobStatus = components["schemas"]["AdminJobStatus"];

export async function getExportStatus(token: string, jobId: string): Promise<AdminJobStatus> {
  const { data, error, response } = await createAdminClient(token).GET("/admin/exports/{job_id}", {
    params: { path: { job_id: jobId } },
    cache: "no-store",
  });
  if (error || !data)
    throw new AdminApiError(response.status, "Export status could not be loaded.");
  return data;
}

export async function getDeletionStatus(token: string, jobId: string): Promise<AdminJobStatus> {
  const { data, error, response } = await createAdminClient(token).GET(
    "/admin/deletions/{job_id}",
    { params: { path: { job_id: jobId } }, cache: "no-store" },
  );
  if (error || !data)
    throw new AdminApiError(response.status, "Deletion status could not be loaded.");
  return data;
}
