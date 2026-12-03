import { formatNumber } from "@/lib/format";

import { Meter } from "../Meter";
import { ChartEmpty } from "./ChartEmpty";

export type FunnelStep = { key: string; label: string; users: number; rate: number | null };

/** Ordered steps of one cohort. Bar length is the share of the first step;
 * the percentage is the conversion the API reports for that step. */
export function Funnel({ steps }: { steps: FunnelStep[] }) {
  const first = steps[0]?.users ?? 0;
  if (!first) return <ChartEmpty message="No signups in this range." />;
  return (
    <ol className="flex flex-1 flex-col justify-between gap-4">
      {steps.map((step) => (
        <li key={step.key}>
          <div className="mb-2 flex items-baseline justify-between gap-3 text-sm">
            <span className="text-ink-muted">{step.label}</span>
            <span className="tabular-nums">
              <span className="font-sans-semibold text-ink">{formatNumber(step.users)}</span>
              {step.rate === null ? null : (
                <span className="ml-2 text-xs text-ink-faint">{step.rate}%</span>
              )}
            </span>
          </div>
          <Meter percent={(step.users / first) * 100} tone="amber" />
        </li>
      ))}
    </ol>
  );
}
