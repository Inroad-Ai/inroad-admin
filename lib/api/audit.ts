import "server-only";

import { throwApiError } from "@/lib/api/admin";
import { createAdminClient } from "@/lib/api/client";
import { compactQuery } from "@/lib/api/query";
import type { components } from "@/lib/api/schema";

export type AdminAuditPage = components["schemas"]["AdminAuditPage"];
export type AdminAuditEvent = components["schemas"]["AdminAuditEventOut"];

export type AuditFilters = {
  cursor?: string;
  email?: string;
  admin_user_id?: string;
  action?: string;
  target_user_id?: string;
};

export async function getAudit(token: string, filters: AuditFilters = {}): Promise<AdminAuditPage> {
  const { data, error, response } = await createAdminClient(token).GET("/admin/audit", {
    params: { query: { ...compactQuery(filters), limit: 25 } },
    cache: "no-store",
  });
  if (error || !data) throwApiError(response.status);
  return data;
}
