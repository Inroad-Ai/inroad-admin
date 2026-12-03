import type { JourneyStep } from "@/lib/run-journey";

import { CopyButton } from "./CopyButton";

/** Everything recorded for one step: endpoint, error, facts, notes and fix. */
export function JourneyStepDetail({ step, open }: { step: JourneyStep; open: boolean }) {
  return (
    <div
      id={`step-${step.n}-detail`}
      className={`${open ? "grid" : "hidden"} col-start-2 mb-2.5 mt-0.5 min-w-0 gap-2.5 rounded-nest border border-line bg-surface-raised p-3`}
    >
      {step.endpoint ? (
        <p className="break-all font-mono text-xs text-ink-muted">{step.endpoint}</p>
      ) : null}
      {step.error ? (
        <div className="grid gap-0.5 rounded-sm border border-error bg-error-subtle px-2.5 py-2">
          <span className="font-mono text-xs font-sans-semibold text-error">{step.error.code}</span>
          <span className="text-xs text-ink-muted">{step.error.message}</span>
        </div>
      ) : null}
      {step.facts.length ? (
        <dl className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-px overflow-hidden rounded-sm border border-line bg-line">
          {step.facts.map((fact) => (
            <div key={fact.label} className="min-w-0 bg-surface px-2.5 py-1.5">
              <dt className="truncate text-2xs text-ink-faint">{fact.label}</dt>
              <dd
                className={`break-all font-mono text-xs tabular-nums ${fact.tone === "flag" ? "font-sans-semibold text-warning" : fact.tone === "zero" ? "text-ink-faint" : "font-sans-semibold"}`}
              >
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
      {step.notes.map((note) => (
        <p key={note} className="text-xs text-ink-muted">
          {note}
        </p>
      ))}
      {step.fix ? (
        <div className="flex flex-wrap items-baseline gap-2 rounded-r-sm border-l-2 border-success bg-success-subtle px-2.5 py-2 text-xs text-ink-muted">
          <b className="font-sans-semibold text-success">Fix</b>
          <span>{step.fix.text}</span>
          {step.fix.settings.map((setting) => (
            <CopyButton key={setting} value={setting} label={setting} look="key" />
          ))}
        </div>
      ) : null}
      {!step.endpoint && !step.error && !step.facts.length && !step.notes.length && !step.fix ? (
        <p className="text-xs text-ink-faint">No further detail was recorded for this step.</p>
      ) : null}
    </div>
  );
}
