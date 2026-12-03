import "server-only";

import { throwApiError } from "@/lib/api/admin";
import { createAdminClient } from "@/lib/api/client";
import { compactQuery, utcDateBound } from "@/lib/api/query";
import type { components } from "@/lib/api/schema";
import type { AdminRunPage } from "@/lib/api/runs";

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
export type AdminCompany = components["schemas"]["AdminCompanyItem"];
export type AdminPerson = components["schemas"]["AdminPersonItem"];
export type AdminOutreach = components["schemas"]["AdminOutreachItem"];
export type AdminConnection = components["schemas"]["AdminConnectionItem"];
export type AdminNotification = components["schemas"]["AdminNotificationItem"];
export type AdminLLMAssignment = components["schemas"]["AdminLLMAssignmentItem"];
export type AdminLLMUsageEvent = components["schemas"]["AdminLLMUsageEventItem"];

export type UserFilters = {
  cursor?: string;
  q?: string;
  status?: "active" | "unverified" | "disabled";
  created_from?: string;
  created_to?: string;
};

export async function getUsers(token: string, filters: UserFilters = {}): Promise<AdminUserPage> {
  const { created_from, created_to, ...query } = compactQuery(filters);
  const { data, error, response } = await createAdminClient(token).GET("/admin/users", {
    params: {
      query: {
        ...query,
        created_from: utcDateBound(created_from, "start"),
        created_to: utcDateBound(created_to, "end"),
        limit: 25,
      },
    },
    cache: "no-store",
  });
  if (error || !data) throwApiError(response.status);
  return data;
}

export async function getUser(token: string, userId: string): Promise<AdminUserDetail> {
  const { data, error, response } = await createAdminClient(token).GET("/admin/users/{user_id}", {
    params: { path: { user_id: userId } },
    cache: "no-store",
  });
  if (error || !data) throwApiError(response.status);
  return data;
}

export async function getUserProfile(token: string, userId: string): Promise<AdminProfile> {
  const { data, error, response } = await createAdminClient(token).GET(
    "/admin/users/{user_id}/profile",
    { params: { path: { user_id: userId } }, cache: "no-store" },
  );
  if (error || !data) throwApiError(response.status);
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
  if (error || !data) throwApiError(response.status);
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
  if (error || !data) throwApiError(response.status);
  return data;
}
