import Link from "next/link";

export function CursorPager({
  pathname,
  search,
  nextCursor,
}: {
  pathname: string;
  search: Record<string, string | undefined>;
  nextCursor?: string | null;
}) {
  const hasCursor = Boolean(search.cursor);
  if (!nextCursor && !hasCursor) return null;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(search))
    if (value && key !== "cursor") params.set(key, value);
  const firstPageHref = params.size ? `${pathname}?${params.toString()}` : pathname;
  params.set("cursor", nextCursor || "");
  return (
    <div className="mt-6 flex justify-end gap-3">
      {hasCursor ? (
        <Link
          href={firstPageHref}
          className="inline-flex items-center justify-center rounded-full border border-line px-5 py-3 font-semibold text-ink transition hover:bg-surface-raised"
        >
          First page
        </Link>
      ) : null}
      {nextCursor ? (
        <Link
          href={`${pathname}?${params.toString()}`}
          className="inline-flex items-center justify-center rounded-full bg-signal-amber px-5 py-3 font-semibold text-on-amber transition hover:bg-signal-amber-hover"
        >
          Next page
        </Link>
      ) : null}
    </div>
  );
}
