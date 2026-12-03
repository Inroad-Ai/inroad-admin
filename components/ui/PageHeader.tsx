import Link from "next/link";
import type { ReactNode } from "react";

import { ArrowLeftIcon } from "./Icons";

/** Every console page opens with this: one heading size, one description
 * width, actions on the right. It owns the gap below it. */
export function PageHeader({
  title,
  description,
  actions,
  back,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <header className="mb-6">
      {back ? (
        <Link
          href={back.href}
          className="mb-3 inline-flex items-center gap-1.5 text-sm font-sans-semibold text-ink-muted transition-colors duration-fast hover:text-ink"
        >
          <ArrowLeftIcon /> {back.label}
        </Link>
      ) : null}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0 max-w-4xl flex-1 basis-96">
          <h1 className="break-words font-display text-3xl font-sans-semibold tracking-display text-ink">
            {title}
          </h1>
          {description ? <p className="mt-2 text-sm text-ink-muted">{description}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </header>
  );
}
