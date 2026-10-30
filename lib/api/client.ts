import "server-only";

import createClient from "openapi-fetch";

import { env } from "@/lib/env";
import type { paths } from "@/lib/api/schema";

export function createAdminClient(token: string) {
  return createClient<paths>({
    baseUrl: env.INROAD_ADMIN_API_URL,
    headers: { authorization: `Bearer ${token}` },
  });
}
