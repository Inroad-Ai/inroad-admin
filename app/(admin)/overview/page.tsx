import { redirect } from "next/navigation";

import { HealthBanner } from "@/components/composed/overview/HealthBanner";
import { MetricsTable } from "@/components/composed/overview/MetricsTable";
import {
  OutcomesPanel,
  ResearchPanel,
  SignupsPanel,
} from "@/components/composed/overview/TrendPanels";
import {
  ModelUsagePanel,
  OlostepCreditsPanel,
} from "@/components/composed/overview/UsageTrendPanels";
import { parseRange, RangeTabs } from "@/components/composed/RangeTabs";
import { AccessDenied } from "@/components/composed/ReadState";
import { Button } from "@/components/ui/Button";
import { Funnel } from "@/components/ui/charts/Funnel";
import { ExternalLinkIcon } from "@/components/ui/Icons";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { StatStrip } from "@/components/ui/Stat";
import { AdminApiError } from "@/lib/api/admin";
import { getLLMUsage } from "@/lib/api/llm";
import { optional } from "@/lib/api/optional";
import { getHealth, getQueues } from "@/lib/api/health";
import { getSourcingStats } from "@/lib/api/sourcing";
import { getFunnel, getOverview, getTimeseries } from "@/lib/api/stats";
import { getAdminSessionToken } from "@/lib/auth/session";
import { env } from "@/lib/env";
import { formatNumber } from "@/lib/format";

export default async function OverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const range = parseRange((await searchParams).range);
  const token = await getAdminSessionToken();
  if (!token) redirect("/login");
  try {
    const bucket = range === "90d" ? "week" : "day";
    const [overview, signups, research, outcomes, funnel, sourcing, llm, health, queues] =
      await Promise.all([
        getOverview(token, range),
        getTimeseries(token, "signups", range, bucket),
        getTimeseries(token, "research_runs", range, bucket),
        getTimeseries(token, "pipeline_outcomes", range, bucket),
        getFunnel(token, range),
        optional(getSourcingStats(token, range)),
        optional(getLLMUsage(token, range)),
        optional(getHealth(token)),
        optional(getQueues(token)),
      ]);
    const external = [
      ["Sentry", env.INROAD_ADMIN_SENTRY_ISSUES_URL],
      ["PostHog", env.INROAD_ADMIN_POSTHOG_DASHBOARD_URL],
    ].filter((link): link is [string, string] => Boolean(link[1]));

    return (
      <>
        <PageHeader
          title="Overview"
          description="Growth, activation and research at a glance. Charts use UTC days."
          actions={
            <>
              {external.map(([label, href]) => (
                <Button
                  key={label}
                  href={href}
                  prefetch={false}
                  target="_blank"
                  rel="noreferrer"
                  size="sm"
                  variant="ghost"
                  icon={<ExternalLinkIcon />}
                  iconPosition="end"
                >
                  {label}
                </Button>
              ))}
              <RangeTabs pathname="/overview" range={range} />
            </>
          }
        />
        <div className="grid gap-5">
          <HealthBanner health={health} queues={queues} />
          <StatStrip
            label="Headline metrics"
            items={[
              {
                label: "New signups",
                value: formatNumber(overview.signups.value),
                delta: { percent: overview.signups.delta_percent },
              },
              {
                label: "Activated users",
                value: formatNumber(overview.activated_users.value),
                delta: { percent: overview.activated_users.delta_percent },
              },
              {
                label: "Research runs",
                value: formatNumber(overview.research_runs.value),
                delta: { percent: overview.research_runs.delta_percent },
              },
              {
                label: "Pipeline success rate",
                value: `${overview.pipeline_success_rate.value}%`,
                delta: { percent: overview.pipeline_success_rate.delta_percent },
              },
            ]}
          />
          <div className="grid gap-5 xl:grid-cols-3">
            <div className="grid min-w-0 xl:col-span-2">
              <SignupsPanel series={signups} />
            </div>
            <Panel title="Activation funnel" description="People who signed up in this range.">
              <Funnel
                steps={funnel.steps.map((step) => ({
                  key: step.key,
                  label: step.label,
                  users: step.users,
                  rate: step.conversion_rate ?? null,
                }))}
              />
            </Panel>
          </div>
          <div className="grid gap-5 xl:grid-cols-2">
            <ResearchPanel series={research} />
            <OutcomesPanel series={outcomes} />
          </div>
          <div className="grid gap-5 xl:grid-cols-2">
            <OlostepCreditsPanel sourcing={sourcing} />
            <ModelUsagePanel llm={llm} />
          </div>
          <MetricsTable overview={overview} />
        </div>
      </>
    );
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 401) redirect("/login");
    if (error instanceof AdminApiError && error.status === 403) return <AccessDenied />;
    throw error;
  }
}
