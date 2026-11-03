import Link from "next/link";
import { redirect } from "next/navigation";

import { AccessDenied, EmptyReadState } from "@/components/composed/ReadState";
import { Card } from "@/components/ui/Card";
import { StatTile } from "@/components/ui/StatTile";
import { TimeSeriesChart } from "@/components/ui/TimeSeriesChart";
import { AdminApiError } from "@/lib/api/admin";
import { getLLMUsage } from "@/lib/api/llm";
import { getAdminSessionToken } from "@/lib/auth/session";
import type { AdminStatsRange } from "@/lib/types/stats";

const RANGES: AdminStatsRange[] = ["7d", "30d", "90d"];

function range(value: string | undefined): AdminStatsRange {
  return value && RANGES.includes(value as AdminStatsRange) ? (value as AdminStatsRange) : "30d";
}

function dateLabel(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

export default async function LLMUsagePage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const selectedRange = range((await searchParams).range);
  const token = await getAdminSessionToken();
  if (!token) return null;
  try {
    const usage = await getLLMUsage(token, selectedRange);
    const points = usage.daily.map((point) => ({
      bucket: point.bucket_start,
      label: dateLabel(point.bucket_start),
      value: point.input_tokens + point.output_tokens,
    }));
    return (
      <section aria-labelledby="llm-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-sm uppercase tracking-utility text-signal-amber">
              LLM usage
            </p>
            <h1 id="llm-heading" className="mt-2 text-3xl font-semibold tracking-heading">
              Token and provider activity
            </h1>
            <p className="mt-2 text-sm text-ink-muted">
              Safe accounting metadata only. Prompts, responses, and keys are never retained here.
            </p>
          </div>
          <nav
            aria-label="LLM usage range"
            className="inline-flex rounded-full bg-surface-raised p-1"
          >
            {RANGES.map((option) => (
              <Link
                key={option}
                href={`/llm?range=${option}`}
                aria-current={selectedRange === option ? "page" : undefined}
                className={`rounded-full px-3 py-1.5 font-mono text-xs uppercase tracking-utility transition ${
                  selectedRange === option
                    ? "bg-signal-amber text-on-amber shadow-amber"
                    : "text-ink-muted hover:bg-surface hover:text-ink"
                }`}
              >
                {option}
              </Link>
            ))}
          </nav>
        </div>
        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          <StatTile label="Attempts" value={usage.totals.events} deltaPercent={null} />
          <StatTile label="Input tokens" value={usage.totals.input_tokens} deltaPercent={null} />
          <StatTile label="Output tokens" value={usage.totals.output_tokens} deltaPercent={null} />
        </div>
        <div className="mt-6 grid gap-6 xl:grid-cols-2">
          <TimeSeriesChart
            eyebrow="UTC daily"
            title="Token volume"
            seriesLabel="Input and output tokens"
            color="rgb(var(--color-signal-amber))"
            points={points}
          />
          <Card
            as="section"
            padding="md"
            className="border border-line"
            aria-labelledby="providers-heading"
          >
            <p className="font-mono text-xs uppercase tracking-utility text-signal-amber">
              Provider mix
            </p>
            <h2 id="providers-heading" className="mt-1 text-lg font-semibold">
              Usage by model
            </h2>
            {usage.by_provider.length === 0 ? (
              <EmptyReadState resource="LLM usage" />
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs uppercase tracking-utility text-ink-faint">
                    <tr>
                      <th className="pb-2 pr-3">Provider</th>
                      <th className="pb-2 pr-3">Model</th>
                      <th className="pb-2 pr-3">Key source</th>
                      <th className="pb-2 text-right">Tokens</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usage.by_provider.map((row) => (
                      <tr
                        key={`${row.provider}:${row.model}:${row.key_source}`}
                        className="border-t border-line"
                      >
                        <td className="py-3 pr-3 font-medium">{row.provider}</td>
                        <td className="py-3 pr-3 text-ink-muted">{row.model}</td>
                        <td className="py-3 pr-3 text-ink-muted">{row.key_source}</td>
                        <td className="py-3 text-right">
                          {(row.input_tokens + row.output_tokens).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      </section>
    );
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 401) redirect("/login");
    if (error instanceof AdminApiError && error.status === 403) return <AccessDenied />;
    throw error;
  }
}
