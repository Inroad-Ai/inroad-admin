import { redirect } from "next/navigation";

import { parseRange, RangeTabs } from "@/components/composed/RangeTabs";
import { AccessDenied } from "@/components/composed/ReadState";
import {
  DocumentUsagePanel,
  findPurpose,
  PurposeTable,
} from "@/components/composed/usage/DocumentUsage";
import { ModelTable } from "@/components/composed/usage/ModelTable";
import { OlostepCounters, WorkloadBudget } from "@/components/composed/usage/OlostepPanels";
import {
  OlostepReliabilityChart,
  OlostepRequestChart,
  TokenChart,
} from "@/components/composed/usage/UsageCharts";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatStrip } from "@/components/ui/Stat";
import { AdminApiError } from "@/lib/api/admin";
import { getLLMUsage } from "@/lib/api/llm";
import { optional } from "@/lib/api/optional";
import { getSourcingStats } from "@/lib/api/sourcing";
import { getAdminSessionToken } from "@/lib/auth/session";
import { formatCompact, formatElapsed, formatNumber, formatRatio } from "@/lib/format";

export default async function LLMUsagePage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const range = parseRange((await searchParams).range);
  const token = await getAdminSessionToken();
  if (!token) redirect("/login");
  try {
    const [usage, sourcing] = await Promise.all([
      getLLMUsage(token, range),
      optional(getSourcingStats(token, range)),
    ]);
    const { totals } = usage;
    const olostep = sourcing?.olostep;
    return (
      <>
        <PageHeader
          title="AI usage"
          description="Model tokens and Olostep calls. Prompts, responses and keys are not stored, so only counts are shown."
          actions={<RangeTabs pathname="/llm" range={range} />}
        />
        <div className="grid gap-5">
          <StatStrip
            label="AI usage summary"
            items={[
              {
                label: "Model requests",
                value: formatNumber(totals.events),
                hint: totals.events
                  ? `${typeof totals.succeeded === "number" ? `${formatRatio(totals.succeeded / totals.events)} succeeded · ` : ""}${formatElapsed(totals.latency_ms / totals.events)} average`
                  : "No requests",
              },
              {
                label: "Tokens",
                value: formatCompact(totals.input_tokens + totals.output_tokens),
                hint: `${formatCompact(totals.input_tokens)} in · ${formatCompact(totals.output_tokens)} out`,
              },
              {
                label: "Olostep requests",
                value: olostep ? formatNumber(olostep.totals.requests) : "Unavailable",
                hint: olostep
                  ? `${formatNumber(olostep.totals.runs)} runs`
                  : "Sourcing is not connected",
              },
              {
                label: "Olostep cache hit rate",
                value: olostep ? formatRatio(olostep.totals.cache_hit_rate) : "Unavailable",
                hint: olostep
                  ? `${formatNumber(olostep.totals.cache_hits)} calls avoided`
                  : "Sourcing is not connected",
              },
            ]}
          />
          <section aria-labelledby="documents-heading" className="grid gap-3">
            <div>
              <Eyebrow>Document reading</Eyebrow>
              <h2
                id="documents-heading"
                className="mt-1 text-lg font-sans-semibold tracking-heading text-ink"
              >
                Tokens spent reading what users upload
              </h2>
            </div>
            <div className="grid gap-5 xl:grid-cols-2">
              <DocumentUsagePanel usage={findPurpose(usage, "resume_parse")} />
              <DocumentUsagePanel usage={findPurpose(usage, "career_arc_parse")} />
            </div>
          </section>
          <div className="grid gap-5 xl:grid-cols-2">
            <TokenChart llm={usage} />
            <OlostepRequestChart sourcing={sourcing} />
          </div>
          <PurposeTable rows={usage.by_purpose ?? []} />
          <ModelTable rows={usage.by_provider} />
          {sourcing && olostep ? (
            <>
              <div className="grid gap-5 xl:grid-cols-2">
                <OlostepReliabilityChart sourcing={sourcing} />
                <WorkloadBudget workloads={olostep.by_workload} />
              </div>
              <OlostepCounters totals={olostep.totals} />
            </>
          ) : null}
        </div>
      </>
    );
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 401) redirect("/login");
    if (error instanceof AdminApiError && error.status === 403) return <AccessDenied />;
    throw error;
  }
}
