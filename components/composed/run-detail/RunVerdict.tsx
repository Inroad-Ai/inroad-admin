import type { ReactNode } from "react";

import { Card } from "@/components/ui/Card";
import type { Verdict } from "@/lib/run-issues";
import type { StepStatus } from "@/lib/run-journey";

import { EYEBROW, STATUS_BG, STATUS_TEXT } from "./run-styles";
import { StatusIcon } from "./StatusIcon";

const ORDER: StepStatus[] = ["ok", "warn", "failed", "running", "waiting", "skipped"];
const NAMES: Record<StepStatus, string> = {
  ok: "done",
  warn: "check",
  failed: "failed",
  running: "running",
  waiting: "not reached",
  skipped: "skipped",
};

export type Kpi = { label: string; value: string; sub: string; status?: StepStatus };

function KpiCell({ children }: { children: ReactNode }) {
  return <div className="min-w-0 bg-surface px-5 py-4">{children}</div>;
}

export function RunVerdict({
  verdict,
  kpis,
  counts,
}: {
  verdict: Verdict;
  kpis: Kpi[];
  counts: Record<StepStatus, number>;
}) {
  const totalSteps = ORDER.reduce((sum, status) => sum + counts[status], 0);
  return (
    <Card as="section" padding="none" aria-label="Verdict" className="overflow-hidden">
      <div className="flex items-start gap-4 p-5">
        <StatusIcon status={verdict.tone} size={30} />
        <div className="min-w-0">
          <h2 className="text-xl font-sans-semibold tracking-heading">{verdict.title}</h2>
          <p className="mt-1 max-w-3xl text-sm text-ink-muted">{verdict.body}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-px border-t border-line bg-line lg:grid-cols-4">
        {kpis.slice(0, 2).map((kpi) => (
          <KpiCell key={kpi.label}>
            <p className={EYEBROW}>{kpi.label}</p>
            <p
              className={`mt-1 text-2xl font-sans-semibold tabular-nums tracking-heading ${kpi.status ? STATUS_TEXT[kpi.status] : ""}`}
            >
              {kpi.value}
            </p>
            <p className="mt-0.5 text-xs text-ink-faint">{kpi.sub}</p>
          </KpiCell>
        ))}
        <KpiCell>
          <p className={EYEBROW}>Steps</p>
          <div className="mb-1.5 mt-2.5 flex h-1.5 gap-0.5 overflow-hidden rounded-full">
            {ORDER.filter((status) => counts[status]).map((status) => (
              <span
                key={status}
                className={`h-full ${STATUS_BG[status]}`}
                style={{ flexGrow: counts[status] }}
              />
            ))}
            {totalSteps === 0 ? <span className="h-full flex-1 bg-line" /> : null}
          </div>
          <p className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-ink-muted">
            {ORDER.filter((status) => counts[status]).map((status) => (
              <span key={status} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className={`h-2 w-2 rounded-sm ${STATUS_BG[status]}`} />
                {counts[status]} {NAMES[status]}
              </span>
            ))}
          </p>
        </KpiCell>
        {kpis.slice(2).map((kpi) => (
          <KpiCell key={kpi.label}>
            <p className={EYEBROW}>{kpi.label}</p>
            <p
              className={`mt-1 text-2xl font-sans-semibold tabular-nums tracking-heading ${kpi.status ? STATUS_TEXT[kpi.status] : ""}`}
            >
              {kpi.value}
            </p>
            <p className="mt-0.5 text-xs text-ink-faint">{kpi.sub}</p>
          </KpiCell>
        ))}
      </div>
    </Card>
  );
}
