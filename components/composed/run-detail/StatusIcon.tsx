import type { StepStatus } from "@/lib/run-journey";

const TONE: Record<StepStatus, string> = {
  ok: "fill-success-subtle stroke-success",
  warn: "fill-warning-subtle stroke-warning",
  failed: "fill-error-subtle stroke-error",
  skipped: "fill-surface stroke-ink-faint",
  running: "fill-signal-teal-subtle stroke-signal-teal",
  waiting: "fill-surface stroke-line",
};

const MARK: Record<StepStatus, string[]> = {
  ok: ["M7 11.4l2.7 2.7L15.3 8.3"],
  failed: ["M8.2 8.2l5.6 5.6", "M13.8 8.2l-5.6 5.6"],
  warn: ["M11 6.6v5.2", "M11 15.2v.1"],
  skipped: ["M7.6 11h6.8"],
  running: ["M11 7v4l2.6 1.6"],
  waiting: [],
};

export function StatusIcon({ status, size = 22 }: { status: StepStatus; size?: number }) {
  const dashed = status === "skipped" || status === "waiting";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 22 22"
      aria-hidden="true"
      className={`shrink-0 ${TONE[status]}`}
    >
      <circle
        cx="11"
        cy="11"
        r="9.8"
        strokeWidth="1.5"
        strokeDasharray={dashed ? "3 2.6" : undefined}
      />
      <g fill="none" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        {MARK[status].map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
}
