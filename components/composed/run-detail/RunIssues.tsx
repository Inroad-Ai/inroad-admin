import { Card } from "@/components/ui/Card";
import type { Issue, Severity } from "@/lib/run-issues";
import type { StepStatus } from "@/lib/run-journey";

import { CopyButton } from "./CopyButton";
import { PILL_BASE, STATUS_PILL } from "./run-styles";
import { StatusIcon } from "./StatusIcon";

const SEVERITY: Record<Severity, { status: StepStatus; label: string }> = {
  failed: { status: "failed", label: "Failed" },
  warn: { status: "warn", label: "Check" },
  expected: { status: "skipped", label: "Expected" },
};

function stepLabel(steps: number[]) {
  if (steps.length === 1) return `Step ${steps[0]}`;
  const sorted = [...steps].sort((a, b) => a - b);
  return `Steps ${sorted[0]}–${sorted.at(-1)}`;
}

export function RunIssues({ issues }: { issues: Issue[] }) {
  return (
    <Card as="section" padding="none" aria-labelledby="issues-title">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-line px-5 py-4">
        <h2 id="issues-title" className="text-base font-sans-semibold tracking-heading">
          What went wrong
        </h2>
        <p className="text-sm text-ink-muted">
          {issues.length ? "Most serious first." : "Nothing was recorded as a problem."}
        </p>
      </div>
      {issues.length ? (
        <ul>
          {issues.map((issue) => {
            const severity = SEVERITY[issue.severity];
            return (
              <li
                key={issue.title}
                className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-3 border-t border-line px-5 py-4 first:border-t-0 sm:grid-cols-[1.5rem_minmax(0,1fr)_auto]"
              >
                <StatusIcon status={severity.status} size={24} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-sans-semibold">{issue.title}</h3>
                    <span className={`${PILL_BASE} ${STATUS_PILL[severity.status]}`}>
                      {severity.label}
                    </span>
                  </div>
                  <p className="mt-1 max-w-3xl text-sm text-ink-muted">{issue.body}</p>
                  {issue.fix ? (
                    <div className="mt-2 flex flex-wrap items-baseline gap-2 text-sm text-ink-muted">
                      <span
                        className={`rounded-sm px-1.5 py-px font-mono text-2xs uppercase tracking-utility ${issue.fix.settings.length || issue.severity !== "expected" ? "bg-success-subtle text-success" : "bg-surface-raised text-ink-muted"}`}
                      >
                        Fix
                      </span>
                      <span>{issue.fix.text}</span>
                      {issue.fix.settings.map((setting) => (
                        <CopyButton key={setting} value={setting} label={setting} look="key" />
                      ))}
                    </div>
                  ) : null}
                </div>
                {issue.steps.length ? (
                  <a
                    href={`#step-${issue.steps[0]}`}
                    data-goto-step={issue.steps[0]}
                    className="col-start-2 inline-flex h-8 items-center self-start justify-self-start whitespace-nowrap rounded-full border border-ink/15 bg-ink/5 px-3 text-xs font-sans-bold text-ink transition duration-fast hover:bg-ink/10 sm:col-start-3"
                  >
                    {stepLabel(issue.steps)}
                  </a>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </Card>
  );
}
