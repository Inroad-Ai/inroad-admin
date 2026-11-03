import Link from "next/link";
import { redirect } from "next/navigation";

import { ActivationFunnel } from "@/components/composed/overview/ActivationFunnel";
import { OverviewKpis } from "@/components/composed/overview/OverviewKpis";
import { ResearchVolumeChart } from "@/components/composed/overview/ResearchVolumeChart";
import { RunOutcomesChart } from "@/components/composed/overview/RunOutcomesChart";
import { SignupsChart } from "@/components/composed/overview/SignupsChart";
import { AccessDenied } from "@/components/composed/ReadState";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { AdminApiError } from "@/lib/api/admin";
import { getFunnel, getOverview, getTimeseries } from "@/lib/api/stats";
import { getAdminSessionToken } from "@/lib/auth/session";
import { env } from "@/lib/env";
import type { AdminStatsRange } from "@/lib/types/stats";

const RANGES: AdminStatsRange[] = ["7d", "30d", "90d"];

function statsRange(value: string | undefined): AdminStatsRange {
  return value && RANGES.includes(value as AdminStatsRange) ? (value as AdminStatsRange) : "30d";
}

export default async function OverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const range = statsRange((await searchParams).range);
  const token = await getAdminSessionToken();
  if (!token) return null;
  try {
    const bucket = range === "90d" ? "week" : "day";
    const [overview, signups, research, outcomes, funnel] = await Promise.all([
      getOverview(token, range),
      getTimeseries(token, "signups", range, bucket),
      getTimeseries(token, "research_runs", range, bucket),
      getTimeseries(token, "pipeline_outcomes", range, bucket),
      getFunnel(token, range),
    ]);
    const hasActivity =
      signups.points.some((point) => (point.value ?? 0) > 0) ||
      research.points.some((point) => (point.value ?? 0) > 0) ||
      outcomes.points.some((point) => (point.value ?? 0) > 0) ||
      funnel.steps.some((step) => step.users > 0);
    return (
      <section aria-labelledby="overview-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-sm uppercase tracking-utility text-signal-amber">
              Overview
            </p>
            <h1 id="overview-heading" className="mt-2 text-3xl font-semibold tracking-heading">
              Platform operations
            </h1>
            <p className="mt-2 text-sm text-ink-muted">All timestamps are UTC.</p>
            {env.INROAD_ADMIN_SENTRY_ISSUES_URL || env.INROAD_ADMIN_POSTHOG_DASHBOARD_URL ? (
              <p className="mt-2 flex flex-wrap gap-3 text-sm">
                {env.INROAD_ADMIN_SENTRY_ISSUES_URL ? (
                  <a
                    href={env.INROAD_ADMIN_SENTRY_ISSUES_URL}
                    className="text-signal-teal underline underline-offset-4"
                    rel="noreferrer"
                    target="_blank"
                  >
                    Error issues
                  </a>
                ) : null}
                {env.INROAD_ADMIN_POSTHOG_DASHBOARD_URL ? (
                  <a
                    href={env.INROAD_ADMIN_POSTHOG_DASHBOARD_URL}
                    className="text-signal-teal underline underline-offset-4"
                    rel="noreferrer"
                    target="_blank"
                  >
                    Product dashboard
                  </a>
                ) : null}
              </p>
            ) : null}
          </div>
          <nav
            aria-label="Statistics range"
            className="inline-flex rounded-full bg-surface-raised p-1"
          >
            {RANGES.map((option) => (
              <Link
                key={option}
                href={`/overview?range=${option}`}
                aria-current={range === option ? "page" : undefined}
                className={`rounded-full px-3 py-1.5 font-mono text-xs uppercase tracking-utility transition ${
                  range === option
                    ? "bg-signal-amber text-on-amber shadow-amber"
                    : "text-ink-muted hover:bg-surface hover:text-ink"
                }`}
              >
                {option}
              </Link>
            ))}
          </nav>
        </div>
        <div className="mt-7">
          <OverviewKpis overview={overview} />
        </div>
        {!hasActivity ? (
          <Card
            as="section"
            padding="md"
            className="mt-6 border border-line"
            aria-label="No activity"
          >
            <h2 className="text-lg font-semibold">No activity in this range</h2>
            <EmptyState className="mt-2">
              No signups, research runs, pipeline outcomes, or funnel activity occurred in the
              selected UTC range.
            </EmptyState>
          </Card>
        ) : null}
        <div className="mt-6 grid gap-6 xl:grid-cols-2">
          <SignupsChart series={signups} />
          <ResearchVolumeChart series={research} />
          <RunOutcomesChart series={outcomes} />
          <ActivationFunnel funnel={funnel} />
        </div>
      </section>
    );
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 401) redirect("/login");
    if (error instanceof AdminApiError && error.status === 403) return <AccessDenied />;
    throw error;
  }
}
