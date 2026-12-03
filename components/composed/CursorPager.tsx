import { Button } from "@/components/ui/Button";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { hrefWith } from "@/lib/hrefs";

type Search = Record<string, string | undefined>;

/** Cursor pages only go forward. `First page` is the way back. `param` lets
 * two independent lists share one page. */
export function CursorPager({
  pathname,
  search,
  nextCursor,
  param = "cursor",
  count,
}: {
  pathname: string;
  search: Search;
  nextCursor?: string | null;
  param?: string;
  count?: number;
}) {
  const onLaterPage = Boolean(search[param]);
  if (!nextCursor && !onLaterPage && count === undefined) return null;
  const others = { cursor: search.cursor };
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3">
      <p className="text-xs text-ink-faint">
        {count === undefined ? null : `${count} on this page`}
        {count !== undefined && !nextCursor ? " · end of list" : null}
      </p>
      <div className="flex gap-2">
        {onLaterPage ? (
          <Button
            size="sm"
            variant="ghost"
            href={hrefWith(pathname, search, { ...others, [param]: undefined })}
          >
            First page
          </Button>
        ) : null}
        {nextCursor ? (
          <Button
            size="sm"
            variant="quiet"
            icon={<ArrowRightIcon />}
            iconPosition="end"
            href={hrefWith(pathname, search, { ...others, [param]: nextCursor })}
          >
            Next page
          </Button>
        ) : null}
      </div>
    </div>
  );
}
