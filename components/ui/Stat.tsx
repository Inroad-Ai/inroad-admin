import Link from "next/link";
import type { ReactNode } from "react";

import { Badge } from "./Badge";
import { Card } from "./Card";

export type StatDelta = {
  percent: number | null | undefined;
  /** For latency and the like, where a rise is bad news. */
  lowerIsBetter?: boolean;
};

export type StatItem = {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  delta?: StatDelta;
  href?: string;
};

const COLUMNS = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "grid-cols-2 xl:grid-cols-4",
} as const;

export function Delta({ percent, lowerIsBetter = false }: StatDelta) {
  if (percent === null || percent === undefined) return <Badge>No prior data</Badge>;
  if (percent === 0) return <Badge>No change</Badge>;
  const better = percent > 0 !== lowerIsBetter;
  return (
    <Badge tone={better ? "success" : "rose"}>
      {percent > 0 ? "▲" : "▼"} {Math.abs(percent).toFixed(1)}%
    </Badge>
  );
}

/** Figures that belong together share one card and one baseline, split by
 * hairlines. Row count must fill the grid: 2, 3, 4 or 8 items. */
export function StatStrip({
  label,
  items,
  columns = 4,
}: {
  label: string;
  items: StatItem[];
  columns?: keyof typeof COLUMNS;
}) {
  return (
    <Card as="section" padding="none" aria-label={label} className="overflow-hidden">
      <dl className={`grid gap-px bg-line ${COLUMNS[columns]}`}>
        {items.map((item) => (
          <div
            key={item.label}
            className="relative flex min-w-0 flex-col bg-surface p-5 transition-colors duration-fast has-[a:hover]:bg-surface-raised"
          >
            <dt className="text-sm text-ink-muted">
              {item.href ? (
                <Link href={item.href} className="after:absolute after:inset-0">
                  {item.label}
                </Link>
              ) : (
                item.label
              )}
            </dt>
            <dd className="mt-2 flex flex-1 flex-col justify-between gap-3">
              <span className="block break-words text-2xl font-sans-semibold tracking-heading text-ink">
                {item.value}
              </span>
              {item.delta || item.hint ? (
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-faint">
                  {item.delta ? <Delta {...item.delta} /> : null}
                  {item.hint}
                </span>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
