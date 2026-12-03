import { StatusStrip } from "@/components/ui/charts/StatusStrip";
import { Panel } from "@/components/ui/Panel";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Timestamp } from "@/components/ui/Timestamp";
import { StructuredValue } from "@/components/composed/StructuredValue";
import { formatElapsed } from "@/lib/format";
import type { HealthRange, ServiceHistory } from "@/lib/health-history";
import type { AdminHealthSample } from "@/lib/types/operations";

const ms = (value: number | null) => (value === null ? "No data" : formatElapsed(value));

export function ServiceCard({
  sample,
  history,
  range,
}: {
  sample: AdminHealthSample;
  history: ServiceHistory | null;
  range: HealthRange;
}) {
  const uptime =
    history?.uptime === null || history?.uptime === undefined
      ? "No data"
      : `${(Math.floor(history.uptime * 10_000) / 100).toFixed(2)}%`;
  const facts: [string, string][] = [
    ["Latency now", ms(sample.latency_ms)],
    ["Median", ms(history?.medianLatency ?? null)],
    ["95th pct", ms(history?.p95Latency ?? null)],
    ["Checks ok", uptime],
  ];
  const details = Object.keys(sample.details).length > 0;
  return (
    <Panel
      title={sample.service}
      description={
        <>
          Checked <Timestamp value={sample.checked_at} />
        </>
      }
      meta={
        <StatusBadge
          status={sample.status}
          label={sample.status === "ok" ? "Operational" : undefined}
        />
      }
    >
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-ink-faint">{label}</dt>
            <dd className="mt-0.5 text-sm font-sans-semibold tabular-nums text-ink">{value}</dd>
          </div>
        ))}
      </dl>
      {history ? (
        <div className="mt-5">
          <StatusStrip
            label={`${sample.service} status over the last ${range}. ${uptime} of ${history.samples} checks were ok.`}
            cells={history.cells}
          />
          <p className="mt-1.5 flex justify-between text-xs text-ink-faint">
            <span>{range === "24h" ? "24 hours ago" : "7 days ago"}</span>
            <span>Now</span>
          </p>
        </div>
      ) : (
        <p className="mt-5 text-xs text-ink-faint">History could not be loaded.</p>
      )}
      {details ? (
        <details className="mt-4 border-t border-line pt-3 text-xs">
          <summary className="cursor-pointer font-sans-semibold text-ink-muted hover:text-ink">
            Last check details
          </summary>
          <div className="mt-2 text-ink">
            <StructuredValue value={sample.details} />
          </div>
        </details>
      ) : null}
    </Panel>
  );
}
