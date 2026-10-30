import type { ReactNode } from "react";

export function EmptyState({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <p className={`text-sm leading-relaxed text-ink-muted ${className}`}>{children}</p>;
}
