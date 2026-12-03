import Form from "next/form";
import Link from "next/link";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { CloseIcon } from "@/components/ui/Icons";
import { hrefWith } from "@/lib/hrefs";

type Search = Record<string, string | undefined>;

/**
 * The filter row above a list. `keep` carries parameters the form does not
 * show (a status tab, a range). `labels` names the active filters, each of
 * which becomes a chip that removes itself.
 */
export function FilterBar({
  pathname,
  search,
  keep = [],
  labels,
  children,
}: {
  pathname: string;
  search: Search;
  keep?: string[];
  labels: Record<string, string>;
  children: ReactNode;
}) {
  const active = Object.keys(labels).filter((key) => search[key]?.trim());
  const cleared = Object.fromEntries(active.map((key) => [key, undefined]));
  return (
    <div className="border-t border-line px-5 py-4">
      <Form
        // Uncontrolled inputs keep their text across a soft navigation, so a
        // cleared filter has to remount them.
        key={JSON.stringify(search)}
        action={pathname}
        className="flex flex-wrap items-end gap-3"
      >
        {keep.map((key) =>
          search[key] ? <input key={key} type="hidden" name={key} value={search[key]} /> : null,
        )}
        {children}
        <Button type="submit" size="control">
          Apply
        </Button>
      </Form>
      {active.length ? (
        <ul className="mt-3 flex flex-wrap items-center gap-2" aria-label="Active filters">
          {active.map((key) => (
            <li key={key}>
              <Link
                href={hrefWith(pathname, search, { [key]: undefined })}
                className="inline-flex h-7 items-center gap-1.5 rounded-full bg-signal-teal-subtle pl-3 pr-2 text-xs font-sans-semibold text-signal-teal transition duration-fast hover:bg-ink/10"
              >
                {labels[key]}: {search[key]}
                <CloseIcon className="h-3 w-3" />
                <span className="sr-only">Remove filter</span>
              </Link>
            </li>
          ))}
          <li>
            <Link
              href={hrefWith(pathname, search, cleared)}
              className="text-xs font-sans-semibold text-ink-muted hover:text-ink"
            >
              Clear all
            </Link>
          </li>
        </ul>
      ) : null}
    </div>
  );
}
