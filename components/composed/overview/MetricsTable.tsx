import { Delta } from "@/components/ui/Stat";
import { Panel } from "@/components/ui/Panel";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { formatElapsed, formatNumber } from "@/lib/format";
import type { AdminStatsOverview } from "@/lib/types/stats";

type MetricKey = Exclude<keyof AdminStatsOverview, "range" | "start_at" | "end_at">;
type Row = {
  key: MetricKey;
  label: string;
  format?: (value: number) => string;
  lowerIsBetter?: boolean;
};

const GROUPS: { label: string; rows: Row[] }[] = [
  {
    label: "Customers",
    rows: [
      { key: "verified_signups", label: "Verified signups" },
      { key: "active_users_7d", label: "Active users, last 7 days" },
      { key: "researching_users", label: "Users who ran research" },
      { key: "byok_users", label: "Users with their own model key" },
    ],
  },
  {
    label: "Research",
    rows: [
      { key: "research_runs_from_cache", label: "Runs served from cache" },
      { key: "research_runs_partial", label: "Partial runs", lowerIsBetter: true },
      {
        key: "research_latency_p50_ms",
        label: "Median latency",
        format: formatElapsed,
        lowerIsBetter: true,
      },
      {
        key: "research_latency_p95_ms",
        label: "95th percentile latency",
        format: formatElapsed,
        lowerIsBetter: true,
      },
    ],
  },
  {
    label: "Engagement",
    rows: [
      { key: "saved_companies", label: "Companies saved" },
      { key: "outreach_drafts", label: "Outreach drafts" },
      { key: "outreach_sent", label: "Outreach sent" },
      { key: "alerts_delivered", label: "Alerts delivered" },
      { key: "alerts_opened", label: "Alerts opened" },
    ],
  },
];

/** Everything the headline figures leave out, with the previous range beside
 * it. A table, because these are looked up, not watched. */
export function MetricsTable({ overview }: { overview: AdminStatsOverview }) {
  return (
    <Panel
      flush
      title="All metrics"
      description="Compared with the previous range of the same length."
    >
      <Table
        caption="Platform metrics"
        minWidth="min-w-[36rem]"
        head={
          <>
            <Th>Metric</Th>
            <Th align="right">This range</Th>
            <Th align="right">Previous</Th>
            <Th align="right">Change</Th>
          </>
        }
      >
        {GROUPS.map((group) => (
          <MetricGroup key={group.label} group={group} overview={overview} />
        ))}
      </Table>
    </Panel>
  );
}

function MetricGroup({
  group,
  overview,
}: {
  group: (typeof GROUPS)[number];
  overview: AdminStatsOverview;
}) {
  return (
    <>
      <Tr>
        <th
          scope="colgroup"
          colSpan={4}
          className="px-5 pb-2 pt-4 text-left text-xs font-sans-semibold text-ink"
        >
          {group.label}
        </th>
      </Tr>
      {group.rows.map(({ key, label, format = formatNumber, lowerIsBetter }) => {
        const metric = overview[key];
        return (
          <Tr key={key}>
            <Td muted>{label}</Td>
            <Td numeric className="font-sans-semibold">
              {format(metric.value)}
            </Td>
            <Td numeric muted>
              {format(metric.previous_value)}
            </Td>
            <Td align="right">
              <Delta percent={metric.delta_percent} lowerIsBetter={lowerIsBetter} />
            </Td>
          </Tr>
        );
      })}
    </>
  );
}
