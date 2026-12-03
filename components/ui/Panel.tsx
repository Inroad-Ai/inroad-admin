import type { ReactNode } from "react";

import { Card } from "./Card";

/** The console's titled card. Heading left, `meta` (a count, a link, a
 * control) right. `flush` removes the body padding for tables and lists. */
export function Panel({
  id,
  title,
  description,
  meta,
  flush = false,
  className = "",
  children,
}: {
  id?: string;
  title: string;
  description?: ReactNode;
  meta?: ReactNode;
  flush?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const titleId = id ? `${id}-title` : undefined;
  return (
    <Card
      as="section"
      padding="none"
      id={id}
      aria-labelledby={titleId}
      aria-label={titleId ? undefined : title}
      className={`flex min-w-0 flex-col ${className}`}
    >
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-5 pb-4 pt-5">
        <div className="min-w-0">
          <h2 id={titleId} className="text-base font-sans-semibold tracking-heading text-ink">
            {title}
          </h2>
          {description ? <p className="mt-0.5 text-sm text-ink-muted">{description}</p> : null}
        </div>
        {meta ? <div className="flex shrink-0 flex-wrap items-center gap-2">{meta}</div> : null}
      </header>
      <div className={`flex min-w-0 flex-1 flex-col ${flush ? "" : "px-5 pb-5"}`}>{children}</div>
    </Card>
  );
}
