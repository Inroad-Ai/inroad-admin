import "server-only";

import { AdminApiError } from "@/lib/api/admin";
import { createAdminClient } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

export type AdminUserPage = components["schemas"]["AdminUserListPage"];
export type AdminUserDetail = components["schemas"]["AdminUserDetail"];
export type AdminProfile = components["schemas"]["AdminProfileOut"];
export type AdminCompanyPage = components["schemas"]["AdminCompanyPage"];
export type AdminPersonPage = components["schemas"]["AdminPersonPage"];
export type AdminOutreachPage = components["schemas"]["AdminOutreachPage"];
export type AdminConnectionPage = components["schemas"]["AdminConnectionPage"];
export type AdminLLMAssignmentPage = components["schemas"]["AdminLLMAssignmentPage"];
export type AdminNotificationPage = components["schemas"]["AdminNotificationPage"];
export type AdminUserChildPage =
  | AdminCompanyPage
  | AdminPersonPage
  | AdminOutreachPage
  | AdminConnectionPage
  | AdminLLMAssignmentPage
  | AdminNotificationPage;
export type AdminRunPage = components["schemas"]["AdminRunPage"];
export type AdminRunDetail = components["schemas"]["AdminRunDetail"];
export type AdminFailurePage = components["schemas"]["AdminFailurePage"];
export type AdminAuditPage = components["schemas"]["AdminAuditPage"];

function reject(status: number): never {
  throw new AdminApiError(status, "The admin service could not complete this request.");
}

export type UserFilters = {
  cursor?: string;
  q?: string;
  status?: "active" | "unverified" | "disabled";
  created_from?: string;
  created_to?: string;
};

export type RunFilters = {
  cursor?: string;
  kind?: string;
  status?: string;
  user_id?: string;
  from?: string;
  to?: string;
};

export type AuditFilters = {
  cursor?: string;
  admin_user_id?: string;
  action?: string;
  target_user_id?: string;
};

export async function getUsers(token: string, filters: UserFilters = {}): Promise<AdminUserPage> {
  const { data, error, response } = await createAdminClient(token).GET("/admin/users", {
    params: { query: { ...filters, limit: 25 } },
    cache: "no-store",
  });
  if (error || !data) reject(response.status);
  return data;
}

export async function getUser(token: string, userId: string): Promise<AdminUserDetail> {
  const { data, error, response } = await createAdminClient(token).GET("/admin/users/{user_id}", {
    params: { path: { user_id: userId } },
    cache: "no-store",
  });
  if (error || !data) reject(response.status);
  return data;
}

export async function getUserProfile(token: string, userId: string): Promise<AdminProfile> {
  const { data, error, response } = await createAdminClient(token).GET(
    "/admin/users/{user_id}/profile",
    { params: { path: { user_id: userId } }, cache: "no-store" },
  );
  if (error || !data) reject(response.status);
  return data;
}

export async function getUserTab(
  token: string,
  userId: string,
  tab: "companies" | "people" | "outreach" | "connections" | "llm" | "notifications",
  cursor?: string,
  usageCursor?: string,
): Promise<AdminUserChildPage> {
  const path = `/admin/users/{user_id}/${tab}` as const;
  const { data, error, response } = await createAdminClient(token).GET(path, {
    params: { path: { user_id: userId }, query: { cursor, usage_cursor: usageCursor, limit: 25 } },
    cache: "no-store",
  });
  if (error || !data) reject(response.status);
  return data;
}

export async function getUserRuns(
  token: string,
  userId: string,
  cursor?: string,
): Promise<AdminRunPage> {
  const { data, error, response } = await createAdminClient(token).GET(
    "/admin/users/{user_id}/runs",
    { params: { path: { user_id: userId }, query: { cursor, limit: 25 } }, cache: "no-store" },
  );
  if (error || !data) reject(response.status);
  return data;
}

export async function getRuns(token: string, filters: RunFilters = {}): Promise<AdminRunPage> {
  const { data, error, response } = await createAdminClient(token).GET("/admin/runs", {
    params: { query: { ...filters, limit: 25 } },
    cache: "no-store",
  });
  if (error || !data) reject(response.status);
  return data;
}

export async function getRun(token: string, runId: string): Promise<AdminRunDetail> {
  const { data, error, response } = await createAdminClient(token).GET("/admin/runs/{run_id}", {
    params: { path: { run_id: runId } },
    cache: "no-store",
  });
  if (error || !data) reject(response.status);
  return data;
}

export async function getFailures(token: string, cursor?: string): Promise<AdminFailurePage> {
  const { data, error, response } = await createAdminClient(token).GET("/admin/failures", {
    params: { query: { cursor, limit: 25 } },
    cache: "no-store",
  });
  if (error || !data) reject(response.status);
  return data;
}

export async function getAudit(token: string, filters: AuditFilters = {}): Promise<AdminAuditPage> {
  const { data, error, response } = await createAdminClient(token).GET("/admin/audit", {
    params: { query: { ...filters, limit: 25 } },
    cache: "no-store",
  });
  if (error || !data) reject(response.status);
  return data;
}
