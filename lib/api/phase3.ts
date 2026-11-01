import "server-only";

import { AdminApiError } from "@/lib/api/admin";
import { createAdminClient } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

type Company = components["schemas"]["AdminGlobalCompanyItem"];
type CompanyDetail = components["schemas"]["AdminGlobalCompanyDetail"];
type CompanyPage = components["schemas"]["AdminGlobalCompanyPage"];
type HealthSample = components["schemas"]["AdminHealthSample"];
type HealthHistory = components["schemas"]["AdminHealthHistory"];
type Queue = components["schemas"]["AdminQueueStatus"];

function reject(status: number): never {
  throw new AdminApiError(status, "The admin service could not complete this request.");
}

export type { Company, CompanyDetail, CompanyPage, HealthHistory, HealthSample, Queue };

export async function getCompanies(
  token: string,
  query: { q?: string; cursor?: string; limit?: number } = {},
): Promise<CompanyPage> {
  const { data, error, response } = await createAdminClient(token).GET("/admin/companies", {
    params: { query },
    cache: "no-store",
  });
  if (error || !data) reject(response.status);
  return data;
}

export async function getCompany(token: string, domain: string): Promise<CompanyDetail> {
  const { data, error, response } = await createAdminClient(token).GET(
    "/admin/companies/{domain}",
    {
      params: { path: { domain } },
      cache: "no-store",
    },
  );
  if (error || !data) reject(response.status);
  return data;
}

export async function getHealth(token: string): Promise<HealthSample[]> {
  const { data, error, response } = await createAdminClient(token).GET("/admin/health", {
    cache: "no-store",
  });
  if (error || !data) reject(response.status);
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
  if (error || !data) reject(response.status);
  return data;
}

export async function getQueues(token: string): Promise<Queue[]> {
  const { data, error, response } = await createAdminClient(token).GET("/admin/queues", {
    cache: "no-store",
  });
  if (error || !data) reject(response.status);
  return data;
}

export async function getSourcingStats(token: string, range: "7d" | "30d" | "90d" = "30d") {
  const { data, error, response } = await createAdminClient(token).GET("/admin/sourcing/stats", {
    params: { query: { range } },
    cache: "no-store",
  });
  if (error || !data) reject(response.status);
  return data;
}

export async function getSourcingSources(
  token: string,
  query: { provider?: string; failing?: boolean; cursor?: string; limit?: number } = {},
) {
  const { data, error, response } = await createAdminClient(token).GET("/admin/sourcing/sources", {
    params: { query },
    cache: "no-store",
  });
  if (error || !data) reject(response.status);
  return data;
}

export async function getIntelStats(token: string) {
  const { data, error, response } = await createAdminClient(token).GET(
    "/admin/intelligence/stats",
    {
      cache: "no-store",
    },
  );
  if (error || !data) reject(response.status);
  return data;
}
