import Link from "next/link";

import { Card } from "@/components/ui/Card";
import { AlertCircleIcon, ArrowRightIcon, CheckCircleIcon } from "@/components/ui/Icons";
import { formatNumber } from "@/lib/format";
import { summarizeHealth, type HealthTone } from "@/lib/health-summary";
import type { AdminHealthSample, AdminQueueStatus } from "@/lib/types/operations";

const TONE: Record<HealthTone, string> = {
  ok: "bg-success-subtle text-success",
  warn: "bg-warning-subtle text-warning",
  down: "bg-error-subtle text-error",
  unknown: "bg-ink/5 text-ink-muted",
};

/** The first thing an operator needs: is anything broken right now. */
export function HealthBanner({
  health,
  queues,
}: {
  health: AdminHealthSample[] | null;
  queues: AdminQueueStatus[] | null;
}) {
  const summary = summarizeHealth(health, queues);
  const Icon = summary.tone === "ok" ? CheckCircleIcon : AlertCircleIcon;
  const facts: [string, string][] = [
    ["Services", health?.length ? `${summary.servicesOk}/${health.length} ok` : "Unknown"],
    ["Workers", queues?.length ? `${summary.workersOk}/${queues.length} healthy` : "Unknown"],
    ["Queued jobs", queues ? formatNumber(summary.queued) : "Unknown"],
  ];
  return (
    <Card
      as="section"
      padding="none"
      aria-label="Current system status"
      className="flex flex-wrap items-center gap-x-8 gap-y-4 px-5 py-4"
    >
      <div className="flex min-w-0 flex-1 basis-72 items-center gap-3">
        <span
          className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${TONE[summary.tone]}`}
        >
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-sans-semibold text-ink">{summary.title}</p>
          <p className="text-xs text-ink-muted">{summary.detail}</p>
        </div>
      </div>
      <dl className="flex flex-wrap gap-x-8 gap-y-3">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-ink-faint">{label}</dt>
            <dd className="text-sm font-sans-semibold tabular-nums text-ink">{value}</dd>
          </div>
        ))}
      </dl>
      <Link
        href="/health"
        className="inline-flex items-center gap-1.5 text-sm font-sans-semibold text-signal-teal hover:text-signal-teal-hover"
      >
        System health <ArrowRightIcon />
      </Link>
    </Card>
  );
}
