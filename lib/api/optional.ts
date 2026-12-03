import "server-only";

import { AdminApiError } from "@/lib/api/admin";

/** An expired session still needs the page-level redirect. A missing
 * permission or a peer-service outage only empties its own panel. */
export async function optional<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 401) throw error;
    return null;
  }
}
