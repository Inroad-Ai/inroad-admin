import type { AdminStatsTimeseries } from "@/lib/types/stats";
import { BarChart } from "@/components/ui/BarChart";

function label(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

export function ResearchVolumeChart({ series }: { series: AdminStatsTimeseries }) {
  const data = series.points.map((point) => ({
    bucket: point.bucket_start,
    label: label(point.bucket_start),
    "Fresh complete": point.fresh_complete ?? 0,
    "Fresh partial": point.fresh_partial ?? 0,
    "Cached complete": point.cached_complete ?? 0,
    "Cached partial": point.cached_partial ?? 0,
  }));
  return (
    <BarChart
      eyebrow="Research"
      title="Research volume"
      points={data}
      series={[
        { key: "Fresh complete", label: "Fresh complete", color: "rgb(var(--color-signal-amber))" },
        { key: "Fresh partial", label: "Fresh partial", color: "rgb(var(--color-warning))" },
        { key: "Cached complete", label: "Cached complete", color: "rgb(var(--color-ink-faint))" },
        { key: "Cached partial", label: "Cached partial", color: "rgb(var(--color-error))" },
      ]}
    />
  );
}
