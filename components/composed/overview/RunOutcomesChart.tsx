import type { AdminStatsTimeseries } from "@/lib/types/stats";
import { BarChart } from "@/components/ui/BarChart";

function label(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

export function RunOutcomesChart({ series }: { series: AdminStatsTimeseries }) {
  const data = series.points.map((point) => ({
    bucket: point.bucket_start,
    label: label(point.bucket_start),
    completed: point.completed ?? 0,
    failed: point.failed ?? 0,
  }));
  return (
    <BarChart
      eyebrow="Operations"
      title="Pipeline outcomes"
      points={data}
      series={[
        { key: "completed", label: "Completed", color: "rgb(var(--color-success))" },
        { key: "failed", label: "Failed", color: "rgb(var(--color-error))" },
      ]}
    />
  );
}
