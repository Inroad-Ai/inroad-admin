import { formatDuration, humanize } from "@/lib/format";
import {
  type AdminRunDetail,
  type Journey,
  type JourneyFix,
  type JourneyStep,
  SERVICE_NAME,
  type ServiceKey,
  type StepStatus,
} from "@/lib/run-journey";
import { categoriesFound, stepFor, type Issue, type Verdict } from "@/lib/run-issues";

/** What a run produced for the user, and where its time went. */

export type CategoryResult = {
  name: string;
  status: StepStatus;
  label: string;
  reason: string;
  step?: number;
};

export type ProviderRow = {
  provider: string;
  usedFor: string;
  calls: string;
  retries: string;
  tokens: string;
  outcome: { status: StepStatus; label: string };
};

export type ServiceTime = {
  service: ServiceKey;
  total: number;
  share: number;
  rows: { step: JourneyStep; value: number | null }[];
  note: string | null;
};

export function stepCounts(journey: Journey) {
  const counts: Record<StepStatus, number> = {
    ok: 0,
    warn: 0,
    failed: 0,
    skipped: 0,
    running: 0,
    waiting: 0,
  };
  for (const step of journey.steps) counts[step.status] += 1;
  return counts;
}

const CATEGORY_STATUS: Record<string, { status: StepStatus; label: (items: number) => string }> = {
  collection_failed: { status: "failed", label: () => "Collection failed" },
  not_found: { status: "skipped", label: () => "Nothing found" },
  not_researched: { status: "skipped", label: () => "Not researched" },
  found_verified: { status: "ok", label: (items) => `Found ${items}` },
  found_uncertain: { status: "warn", label: (items) => `Found ${items}, unverified` },
};

export function userResult(run: AdminRunDetail, journey: Journey): CategoryResult[] {
  const rank: Record<StepStatus, number> = {
    failed: 0,
    warn: 1,
    ok: 2,
    running: 3,
    waiting: 4,
    skipped: 5,
  };
  return (run.research?.coverage ?? [])
    .map((item) => {
      const mapped = CATEGORY_STATUS[item.status] ?? {
        status: "skipped" as StepStatus,
        label: () => humanize(item.status),
      };
      const step =
        item.status === "collection_failed"
          ? stepFor(journey, item.category === "news" ? "signals" : item.category)?.n
          : undefined;
      return {
        name: humanize(item.category),
        status: mapped.status,
        label: mapped.label(item.items),
        reason: item.reason ? humanize(item.reason) : "No reason recorded",
        step,
      };
    })
    .sort((a, b) => rank[a.status] - rank[b.status]);
}

const USED_FOR: Record<string, string> = {
  gap_fill: "Search for missing pages",
  fetch: "Download the website",
  extraction: "Pull facts from pages",
};

export function providerRows(run: AdminRunDetail): ProviderRow[] {
  const gapFill = run.research?.sourcing_run?.stages.find((stage) => stage.key === "gap_fill");
  const crawl = run.research?.sourcing_run?.stages.find((stage) => stage.key === "crawl");
  const maxCalls = typeof gapFill?.stats?.max_calls === "number" ? gapFill.stats.max_calls : null;
  const fetched =
    typeof crawl?.stats?.fetched_pages === "number" ? crawl.stats.fetched_pages : null;
  return (run.research?.provider_usage ?? []).map((row) => {
    const requests = row.requests ?? null;
    let outcome: ProviderRow["outcome"] = { status: "ok", label: "Used" };
    if (requests === 0) outcome = { status: "warn", label: "Never called" };
    else if (row.operation === "gap_fill" && maxCalls !== null && (requests ?? 0) >= maxCalls)
      outcome = { status: "warn", label: "Budget used up" };
    else if (row.operation === "fetch" && fetched !== null)
      outcome = { status: "ok", label: `${fetched} ${fetched === 1 ? "page" : "pages"}` };
    const hasTokens = row.input_tokens !== null && row.input_tokens !== undefined;
    return {
      provider: row.provider === "llm" ? "LLM" : row.provider,
      usedFor: USED_FOR[row.operation] ?? humanize(row.operation),
      calls:
        requests === null
          ? "n/a"
          : row.operation === "gap_fill" && maxCalls !== null
            ? `${requests} / ${maxCalls}`
            : String(requests),
      retries: row.retries === null || row.retries === undefined ? "n/a" : String(row.retries),
      tokens: hasTokens ? `${row.input_tokens} / ${row.output_tokens ?? 0}` : "n/a",
      outcome,
    };
  });
}

/** Overlapping steps of one service (people and news run together) count once. */
function busyTime(steps: JourneyStep[]): number {
  const spans = steps
    .filter((step) => step.start !== null && step.duration !== null)
    .map((step) => [step.start!, step.start! + step.duration!] as const)
    .sort((a, b) => a[0] - b[0]);
  let total = 0;
  let end = -Infinity;
  for (const [from, to] of spans) {
    if (from >= end) {
      total += to - from;
      end = to;
    } else if (to > end) {
      total += to - end;
      end = to;
    }
  }
  return total;
}

export function timeByService(journey: Journey): ServiceTime[] {
  const services: ServiceKey[] = ["sourcing", "api"];
  return services
    .map((service) => {
      const steps = journey.steps.filter((step) => step.service === service);
      const total = busyTime(steps);
      return {
        service,
        total,
        share: journey.total ? total / journey.total : 0,
        rows: steps.map((step) => ({ step, value: step.duration })),
        note: steps.some((step) => step.alongside)
          ? `Steps ${steps
              .filter((step) => step.alongside || steps.some((other) => other.alongside === step.n))
              .map((step) => step.n)
              .join(" and ")} ran at the same time, so they count once.`
          : null,
      };
    })
    .filter((item) => item.rows.length);
}

export function buildReport(
  run: AdminRunDetail,
  journey: Journey,
  issues: Issue[],
  verdict: Verdict,
  pageUrl: string,
): string {
  const { found, total } = categoriesFound(run);
  const lines = [
    `INROAD ${run.kind.toUpperCase()} RUN REPORT${run.company_domain ? ` - ${run.company_domain}` : ""}`,
    `Run ${run.id} | ${new Date(run.created_at).toISOString()} | ${formatDuration(journey.total)} | ${run.status.toUpperCase()}`,
    `Link: ${pageUrl}`,
    `User id: ${run.user_id}`,
    "",
    verdict.title,
  ];
  if (issues.length) {
    lines.push("", "What went wrong");
    issues.forEach((issue, index) => {
      const where = issue.steps.length ? `, step ${issue.steps.join("-")}` : "";
      lines.push(`${index + 1}. ${issue.severity.toUpperCase()}  ${issue.title}${where}`);
      lines.push(`   ${issue.body}`);
      if (issue.fix) {
        lines.push(
          `   Fix: ${issue.fix.text}${issue.fix.settings.length ? ` (${issue.fix.settings.join(", ")})` : ""}`,
        );
      }
    });
  }
  lines.push("", "Steps");
  for (const step of journey.steps) {
    const time =
      step.timing === "none"
        ? "not timed"
        : `${step.timing === "estimated" ? "~" : ""}${formatDuration(step.duration)}`;
    lines.push(
      `${String(step.n).padStart(2, "0")}. [${SERVICE_NAME[step.service]}] ${step.title}: ${step.status}, ${time}`,
    );
    if (step.error) lines.push(`    ${step.error.code}: ${step.error.message}`);
  }
  lines.push(
    "",
    `Time: ${timeByService(journey)
      .map(
        (item) =>
          `${SERVICE_NAME[item.service]} ${formatDuration(item.total)} (${Math.round(item.share * 100)}%)`,
      )
      .join(" | ")}`,
  );
  if (total) lines.push(`Data collected: ${found} of ${total} categories`);
  if (journey.clockNote) lines.push(`Note: ${journey.clockNote}`);
  return lines.join("\n");
}
