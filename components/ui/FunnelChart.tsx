import { Card } from "@/components/ui/Card";

export type FunnelChartStep = {
  key: string;
  label: string;
  users: number;
  conversionRate: number | null;
};

export function FunnelChart({
  title,
  eyebrow,
  steps,
}: {
  title: string;
  eyebrow: string;
  steps: FunnelChartStep[];
}) {
  const maximum = steps[0]?.users || 1;
  return (
    <Card as="section" padding="md" className="border border-line" aria-labelledby="funnel-heading">
      <p className="font-mono text-xs uppercase tracking-utility text-signal-amber">{eyebrow}</p>
      <h2 id="funnel-heading" className="mt-1 text-lg font-semibold">
        {title}
      </h2>
      <ol className="mt-6 space-y-4">
        {steps.map((step) => {
          const width = step.users === 0 ? 0 : Math.max(4, (step.users / maximum) * 100);
          return (
            <li key={step.key}>
              <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                <span className="text-ink-muted">{step.label}</span>
                <span className="font-mono text-xs text-ink">
                  {step.users.toLocaleString()}
                  {step.conversionRate === null ? "" : ` · ${step.conversionRate}%`}
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-paper">
                <div
                  className="h-full rounded-full bg-signal-amber"
                  style={{ width: `${width}%` }}
                />
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
