import type { ReactNode } from "react";

/** A labelled control. `hint` sits under the control it explains. */
export function Field({
  label,
  hint,
  className = "",
  children,
}: {
  label: string;
  hint?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`grid min-w-0 content-start gap-1.5 ${className}`}>
      <span className="text-xs font-sans-semibold text-ink-muted">{label}</span>
      {children}
      {hint ? <span className="text-xs text-ink-faint">{hint}</span> : null}
    </label>
  );
}
