import { TimeChart } from "@/components/ui/charts/TimeChart";
import { Panel } from "@/components/ui/Panel";
import { formatDay } from "@/lib/format";
import type { AdminStatsTimeseries } from "@/lib/types/stats";

const bucketText = (series: AdminStatsTimeseries) => (series.bucket === "week" ? "week" : "day");

export function SignupsPanel({ series }: { series: AdminStatsTimeseries }) {
  return (
    <Panel title="Signups" description={`New accounts per ${bucketText(series)}, UTC.`}>
      <TimeChart
        kind="area"
        series={[{ key: "signups", label: "Signups", color: "amber" }]}
        points={series.points.map((point) => ({
          bucket: point.bucket_start,
          label: formatDay(point.bucket_start),
          signups: point.value ?? 0,
        }))}
      />
    </Panel>
  );
}

/** Hue says complete or partial, strength says fresh or cached. */
export function ResearchPanel({ series }: { series: AdminStatsTimeseries }) {
  return (
    <Panel
      title="Research runs"
      description={`Runs per ${bucketText(series)} by result and origin, UTC.`}
    >
      <TimeChart
        kind="stacked"
        series={[
          { key: "freshComplete", label: "Fresh, complete", color: "teal" },
          { key: "cachedComplete", label: "Cached, complete", color: "tealSoft" },
          { key: "freshPartial", label: "Fresh, partial", color: "amber" },
          { key: "cachedPartial", label: "Cached, partial", color: "amberSoft" },
        ]}
        points={series.points.map((point) => ({
          bucket: point.bucket_start,
          label: formatDay(point.bucket_start),
          freshComplete: point.fresh_complete ?? 0,
          cachedComplete: point.cached_complete ?? 0,
          freshPartial: point.fresh_partial ?? 0,
          cachedPartial: point.cached_partial ?? 0,
        }))}
      />
    </Panel>
  );
}

export function OutcomesPanel({ series }: { series: AdminStatsTimeseries }) {
  return (
    <Panel
      title="Pipeline outcomes"
      description={`Finished pipeline runs per ${bucketText(series)}, UTC.`}
    >
      <TimeChart
        kind="stacked"
        series={[
          { key: "completed", label: "Completed", color: "teal" },
          { key: "failed", label: "Failed", color: "rose" },
        ]}
        points={series.points.map((point) => ({
          bucket: point.bucket_start,
          label: formatDay(point.bucket_start),
          completed: point.completed ?? 0,
          failed: point.failed ?? 0,
        }))}
      />
    </Panel>
  );
}
