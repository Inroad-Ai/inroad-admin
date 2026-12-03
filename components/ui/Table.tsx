import Link from "next/link";
import type { ReactNode, TdHTMLAttributes, ThHTMLAttributes } from "react";

type Align = "left" | "right";

const ALIGN: Record<Align, string> = { left: "text-left", right: "text-right" };
const EDGE = "first:pl-5 last:pr-5";

/** One table look for the whole console. It scrolls inside its card, so the
 * page itself never scrolls sideways. */
export function Table({
  caption,
  head,
  children,
  minWidth = "min-w-[44rem]",
}: {
  caption: string;
  head: ReactNode;
  children: ReactNode;
  minWidth?: string;
}) {
  return (
    <div className="relative overflow-x-auto">
      <table className={`w-full ${minWidth} border-collapse text-sm`}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-y border-line bg-surface-raised">{head}</tr>
        </thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
    </div>
  );
}

export function Th({
  align = "left",
  className = "",
  ...props
}: Omit<ThHTMLAttributes<HTMLTableCellElement>, "align"> & { align?: Align }) {
  return (
    <th
      scope="col"
      className={`utility-label whitespace-nowrap px-4 py-2.5 text-2xs text-ink-faint ${EDGE} ${ALIGN[align]} ${className}`}
      {...props}
    />
  );
}

export function Td({
  align = "left",
  numeric = false,
  muted = false,
  error = false,
  className = "",
  ...props
}: Omit<TdHTMLAttributes<HTMLTableCellElement>, "align"> & {
  align?: Align;
  numeric?: boolean;
  muted?: boolean;
  error?: boolean;
}) {
  return (
    <td
      className={`px-4 py-3 align-middle ${EDGE} ${ALIGN[numeric ? "right" : align]} ${numeric ? "whitespace-nowrap tabular-nums" : ""} ${error ? "text-error" : muted ? "text-ink-muted" : "text-ink"} ${className}`}
      {...props}
    />
  );
}

export function Tr({
  children,
  interactive = false,
}: {
  children: ReactNode;
  interactive?: boolean;
}) {
  return (
    <tr
      className={
        interactive ? "group relative transition-colors duration-fast hover:bg-ink/5" : undefined
      }
    >
      {children}
    </tr>
  );
}

/** Stretches over its interactive row, so the whole row opens the record. */
export function RowLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="font-sans-semibold text-ink after:absolute after:inset-0 group-hover:text-signal-teal"
    >
      {children}
    </Link>
  );
}

/** A second link inside an interactive row: sits above the stretched one. */
export function CellLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="relative z-10 text-signal-teal transition-colors duration-fast hover:text-signal-teal-hover hover:underline"
    >
      {children}
    </Link>
  );
}

/** Two lines in one cell: what it is, then the quiet detail. */
export function CellStack({ title, detail }: { title: ReactNode; detail?: ReactNode }) {
  return (
    <span className="block min-w-0 max-w-xs">
      <span className="block truncate">{title}</span>
      {detail ? (
        <span className="mt-0.5 block truncate text-xs text-ink-faint">{detail}</span>
      ) : null}
    </span>
  );
}

export function Dash() {
  return <span className="text-ink-faint">-</span>;
}
