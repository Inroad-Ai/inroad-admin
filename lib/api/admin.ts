import "server-only";

import type { AdminMe } from "@/lib/types";
import { createAdminClient } from "@/lib/api/client";

export type { AdminMe } from "@/lib/types";

export class AdminApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export function throwApiError(status: number): never {
  throw new AdminApiError(status, "The admin service could not complete this request.");
}

export async function getAdminMe(token: string): Promise<AdminMe> {
  const { data, error, response } = await createAdminClient(token).GET("/admin/me", {
    cache: "no-store",
  });
  if (error || !data) {
    throw new AdminApiError(response.status, "The admin service did not accept this request.");
  }
  return data;
}
