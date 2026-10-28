import type { ReactNode } from "react";

export function EmptyState({
  title,
  children,
  className = "",
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-card border border-ink/10 bg-surface p-8 text-center ${className}`}
    >
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-2 text-ink-muted">{children}</p>
    </section>
  );
}
