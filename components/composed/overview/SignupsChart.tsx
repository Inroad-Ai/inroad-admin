import type { AdminStatsTimeseries } from "@/lib/types/stats";
import { TimeSeriesChart } from "@/components/ui/TimeSeriesChart";

function label(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

export function SignupsChart({ series }: { series: AdminStatsTimeseries }) {
  const data = series.points.map((point) => ({
    bucket: point.bucket_start,
    date: label(point.bucket_start),
    label: label(point.bucket_start),
    value: point.value ?? 0,
  }));
  return (
    <TimeSeriesChart
      eyebrow="Acquisition"
      title="Signups"
      seriesLabel="Signups"
      color="rgb(var(--color-signal-amber))"
      points={data}
    />
  );
}
