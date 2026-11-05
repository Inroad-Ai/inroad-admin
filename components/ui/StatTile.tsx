import { Card } from "@/components/ui/Card";

export function StatTile({
  label,
  value,
  suffix = "",
  deltaPercent,
}: {
  label: string;
  value: number;
  suffix?: string;
  deltaPercent: number | null;
}) {
  const delta =
    deltaPercent === null
      ? "No prior data"
      : `${deltaPercent > 0 ? "+" : ""}${deltaPercent}% vs. prior period`;
  const deltaClass =
    deltaPercent === null
      ? "text-ink-faint"
      : deltaPercent > 0
        ? "text-success"
        : deltaPercent < 0
          ? "text-error"
          : "text-ink-muted";

  return (
    <Card padding="sm" className="min-h-32 border border-line">
      <p className="font-mono text-xs uppercase tracking-utility text-ink-faint">{label}</p>
      <p className="mt-3 text-3xl font-semibold tracking-heading">
        {value.toLocaleString()}
        {suffix}
      </p>
      <p className={`mt-2 text-xs ${deltaClass}`}>{delta}</p>
    </Card>
  );
}
