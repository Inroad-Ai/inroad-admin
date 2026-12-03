import { CounterList } from "@/components/ui/DetailList";
import { Meter } from "@/components/ui/Meter";
import { Panel } from "@/components/ui/Panel";
import { formatNumber, humanize } from "@/lib/format";
import type { AdminSourcingStats } from "@/lib/types/operations";

type Olostep = AdminSourcingStats["olostep"];

const WORKLOADS: Record<string, string> = {
  research_gap_fill: "Research gap fill",
  company_discovery: "Company discovery",
};

export function WorkloadBudget({ workloads }: { workloads: Olostep["by_workload"] }) {
  return (
    <Panel title="Olostep budget" description="Calls used out of each workload's safety limit.">
      {workloads.length ? (
        <ul className="grid gap-5">
          {workloads.map((row) => {
            const used = row.budgeted_requests ? (row.requests / row.budgeted_requests) * 100 : 0;
            return (
              <li key={row.workload}>
                <div className="mb-2 flex items-baseline justify-between gap-4 text-sm">
                  <span className="font-sans-semibold">
                    {WORKLOADS[row.workload] ?? humanize(row.workload)}
                  </span>
                  <span className="tabular-nums text-ink-muted">
                    <span className="font-sans-semibold text-ink">
                      {formatNumber(row.requests)}
                    </span>{" "}
                    of {formatNumber(row.budgeted_requests)}
                  </span>
                </div>
                <Meter percent={used} tone={used >= 90 ? "rose" : used >= 75 ? "amber" : "teal"} />
                <p className="mt-2 text-xs text-ink-faint">
                  {Math.round(used)}% used · {formatNumber(row.runs)} runs ·{" "}
                  {formatNumber(row.cache_hits)} cache hits · {formatNumber(row.failures)} failures
                </p>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-ink-muted">No workloads ran in this range.</p>
      )}
    </Panel>
  );
}

export function OlostepCounters({ totals }: { totals: Olostep["totals"] }) {
  const groups: [string, [string, number][]][] = [
    [
      "Calls",
      [
        ["Provider requests", totals.requests],
        ["Research searches", totals.searches],
        ["Rendered scrapes", totals.scrapes],
        ["Discovery queries", totals.query_searches],
        ["Domain resolutions", totals.resolution_searches],
      ],
    ],
    [
      "Results",
      [
        ["Documents added", totals.documents_added],
        ["Documents replaced", totals.documents_replaced],
        ["Duplicates skipped", totals.duplicates_skipped],
        ["Gaps identified", totals.gaps_identified],
      ],
    ],
    [
      "Limits",
      [
        ["Budgeted requests", totals.budgeted_requests],
        ["Cache hits", totals.cache_hits],
        ["Refused actions", totals.refused_actions],
        ["Provider failures", totals.failures],
      ],
    ],
  ];
  return (
    <Panel
      title="Olostep counters"
      description="Cost, balance and remaining credits are not shown: the provider does not return them."
    >
      <div className="grid gap-x-10 gap-y-6 lg:grid-cols-3">
        {groups.map(([title, rows]) => (
          <section key={title}>
            <h3 className="mb-2.5 text-xs font-sans-semibold text-ink">{title}</h3>
            <CounterList rows={rows.map(([label, value]) => [label, formatNumber(value)])} />
          </section>
        ))}
      </div>
    </Panel>
  );
}
