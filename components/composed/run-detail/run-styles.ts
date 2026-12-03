import type { ServiceKey, StepStatus } from "@/lib/run-journey";

export const STATUS_LABEL: Record<StepStatus, string> = {
  ok: "Done",
  warn: "Check",
  failed: "Failed",
  skipped: "Skipped",
  running: "Running",
  waiting: "Not reached",
};

export const STATUS_PILL: Record<StepStatus, string> = {
  ok: "bg-success-subtle text-success",
  warn: "bg-warning-subtle text-warning",
  failed: "bg-error-subtle text-error",
  skipped: "border border-line bg-surface-raised text-ink-muted",
  running: "bg-signal-teal-subtle text-signal-teal",
  waiting: "border border-line bg-surface-raised text-ink-faint",
};

export const STATUS_TEXT: Record<StepStatus, string> = {
  ok: "text-success",
  warn: "text-warning",
  failed: "text-error",
  skipped: "text-ink-faint",
  running: "text-signal-teal",
  waiting: "text-ink-faint",
};

export const STATUS_BG: Record<StepStatus, string> = {
  ok: "bg-success",
  warn: "bg-warning",
  failed: "bg-error",
  skipped: "bg-ink-faint",
  running: "bg-signal-teal",
  waiting: "bg-line",
};

export const SERVICE_TAG: Record<ServiceKey, string> = {
  api: "bg-signal-teal-subtle text-signal-teal",
  sourcing: "bg-signal-amber-subtle text-signal-amber",
};

export const SERVICE_BAR: Record<ServiceKey, string> = {
  api: "bg-signal-teal",
  sourcing: "bg-signal-amber",
};

export const PILL_BASE =
  "inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 font-sans text-eyebrow font-sans-bold";

export const TAG_BASE =
  "inline-flex items-center whitespace-nowrap rounded-sm px-1.5 py-px font-mono text-2xs tracking-utility";

export const EYEBROW = "utility-label text-2xs text-ink-faint";
