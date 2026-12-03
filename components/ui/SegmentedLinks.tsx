import Link from "next/link";

export type SegmentedItem = { href: string; label: string; active: boolean };

/** Link-based segmented control: the URL holds the choice, so a view can be
 * bookmarked and shared. Same look as the web app's Tabs. */
export function SegmentedLinks({ label, items }: { label: string; items: SegmentedItem[] }) {
  return (
    <nav
      aria-label={label}
      className="scrollbar-none inline-flex max-w-full gap-0.5 overflow-x-auto rounded-full border border-line bg-ink/5 p-1"
    >
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          scroll={false}
          aria-current={item.active ? "page" : undefined}
          className={`inline-flex h-8 shrink-0 items-center rounded-full px-3.5 text-sm font-sans-semibold transition duration-fast ease-standard ${
            item.active ? "bg-ink/10 text-ink" : "text-ink-muted hover:text-ink"
          }`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

/** Underlined tabs for the sections of one record. */
export function TabLinks({ label, items }: { label: string; items: SegmentedItem[] }) {
  return (
    <nav aria-label={label} className="scrollbar-none overflow-x-auto border-b border-line">
      <div className="flex min-w-max gap-5">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            scroll={false}
            aria-current={item.active ? "page" : undefined}
            className={`-mb-px border-b-2 pb-3 pt-1 text-sm font-sans-semibold transition-colors duration-fast ${
              item.active
                ? "border-signal-amber text-ink"
                : "border-transparent text-ink-muted hover:text-ink"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
