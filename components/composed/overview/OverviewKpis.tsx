import type { AdminStatsOverview } from "@/lib/types/stats";
import { StatTile } from "@/components/ui/StatTile";

type Metric = keyof Pick<
  AdminStatsOverview,
  | "signups"
  | "activated_users"
  | "researching_users"
  | "research_runs"
  | "pipeline_success_rate"
  | "outreach_sent"
  | "saved_companies"
  | "active_users_7d"
>;

const TILES: { key: Metric; label: string; suffix?: string }[] = [
  { key: "signups", label: "Signups" },
  { key: "activated_users", label: "Activated users" },
  { key: "researching_users", label: "Researching users" },
  { key: "research_runs", label: "Research runs" },
  { key: "pipeline_success_rate", label: "Run success", suffix: "%" },
  { key: "outreach_sent", label: "Outreach sent" },
  { key: "saved_companies", label: "Companies saved" },
  { key: "active_users_7d", label: "Active users · 7d" },
];

export function OverviewKpis({ overview }: { overview: AdminStatsOverview }) {
  return (
    <section aria-label="Key platform metrics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {TILES.map(({ key, label, suffix = "" }) => {
        const metric = overview[key];
        return (
          <StatTile
            key={key}
            label={label}
            value={metric.value}
            suffix={suffix}
            deltaPercent={metric.delta_percent ?? null}
          />
        );
      })}
    </section>
  );
}
