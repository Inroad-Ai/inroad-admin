import "server-only";

import { throwApiError } from "@/lib/api/admin";
import { createAdminClient } from "@/lib/api/client";
import { compactQuery } from "@/lib/api/query";
import type { components } from "@/lib/api/schema";

export type Company = components["schemas"]["AdminGlobalCompanyItem"];
export type CompanyDetail = components["schemas"]["AdminGlobalCompanyDetail"];
export type CompanyPage = components["schemas"]["AdminGlobalCompanyPage"];

export async function getCompanies(
  token: string,
  query: { q?: string; cursor?: string; limit?: number } = {},
): Promise<CompanyPage> {
  const { data, error, response } = await createAdminClient(token).GET("/admin/companies", {
    params: { query: compactQuery(query) },
    cache: "no-store",
  });
  if (error || !data) throwApiError(response.status);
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
  if (error || !data) throwApiError(response.status);
  return data;
}
