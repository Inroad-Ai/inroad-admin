import "server-only";

import type { components } from "@/lib/api/schema";
import { createAdminClient } from "@/lib/api/client";
import { AdminApiError } from "@/lib/api/admin";

export type AdminItem = components["schemas"]["AdminItem"];
export type AdminJobStatus = components["schemas"]["AdminJobStatus"];

export async function getAdmins(token: string): Promise<AdminItem[]> {
  const { data, error, response } = await createAdminClient(token).GET("/admin/admins", {
    cache: "no-store",
  });
  if (error || !data)
    throw new AdminApiError(response.status, "Administrators could not be loaded.");
  return data;
}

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
