import type { ReactNode } from "react";

export function DetailList({
  columns = 2,
  children,
}: {
  columns?: 1 | 2 | 3;
  children: ReactNode;
}) {
  const grid = { 1: "", 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3" }[columns];
  return <dl className={`grid gap-x-8 gap-y-4 ${grid}`}>{children}</dl>;
}

export function Detail({
  label,
  wide = false,
  children,
}: {
  label: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={`min-w-0 ${wide ? "sm:col-span-full" : ""}`}>
      <dt className="text-xs text-ink-faint">{label}</dt>
      <dd className="mt-1 min-w-0 break-words text-sm text-ink">{children}</dd>
    </div>
  );
}

/** Label left, value right, hairline between. For short counters. */
export function CounterList({ rows }: { rows: [label: string, value: ReactNode][] }) {
  return (
    <dl className="divide-y divide-line text-sm">
      {rows.map(([label, value]) => (
        <div
          key={label}
          className="flex items-baseline justify-between gap-4 py-2.5 first:pt-0 last:pb-0"
        >
          <dt className="text-ink-muted">{label}</dt>
          <dd className="font-sans-semibold tabular-nums text-ink">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
