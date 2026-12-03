import "server-only";

/**
 * Browser GET forms submit every named control, including controls left blank.
 * The admin API intentionally validates UUIDs and enum values strictly, so an
 * empty string must mean "no filter" rather than an invalid filter value.
 */
export function compactQuery<T extends Record<string, unknown>>(query: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(query).flatMap(([key, value]) => {
      if (value === null || value === undefined) return [];
      if (typeof value !== "string") return [[key, value]];

      const trimmed = value.trim();
      return trimmed ? [[key, trimmed]] : [];
    }),
  ) as Partial<T>;
}

/** HTML date controls have no time or timezone. Admin read views use UTC, so
 * translate their date-only bounds before sending them to the API. */
export function utcDateBound(value: string | undefined, edge: "start" | "end"): string | undefined {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  return edge === "start" ? `${value}T00:00:00Z` : `${value}T23:59:59.999999Z`;
}
