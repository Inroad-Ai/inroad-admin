import type { components } from "@/lib/api/schema";

// The API's OpenAPI output is the only permission type source. Regenerate it
// with `pnpm generate-api-client` whenever an admin API permission changes.
export type AdminPermission = components["schemas"]["AdminPermission"];

export function can(permissions: readonly AdminPermission[], permission: AdminPermission) {
  return permissions.includes(permission);
}
