type Search = Record<string, string | undefined>;

/** Same page, some parameters changed. Changing any filter drops the cursor:
 * a cursor is only valid for the query that produced it. */
export function hrefWith(pathname: string, search: Search, patch: Search = {}): string {
  const merged: Search = { ...search, cursor: undefined, ...patch };
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(merged)) {
    if (value?.trim()) params.set(key, value.trim());
  }
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}
