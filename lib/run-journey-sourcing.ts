import { humanize } from "@/lib/format";
import type {
  AdminResearchDiagnostics,
  AdminSourcingRun,
  AdminSourcingStage,
  JourneyFact,
  JourneyStep,
  StepStatus,
  Timing,
} from "@/lib/run-journey-types";

/** Turns sourcing's recorded stages and collector results into journey steps. */
function stat(stage: AdminSourcingStage | undefined, key: string): number | null {
  const value = stage?.stats?.[key];
  return typeof value === "number" ? value : null;
}

function count(value: number | null, singular: string, plural = `${singular}s`) {
  return value === null ? `unknown ${plural}` : `${value} ${value === 1 ? singular : plural}`;
}

const FLAGGED: Record<string, (stage: AdminSourcingStage) => string[]> = {
  gap_fill: (stage) =>
    (stat(stage, "calls") ?? 0) >= (stat(stage, "max_calls") ?? Infinity)
      ? ["calls", "refused"]
      : ["refused"],
  extraction: (stage) => (stat(stage, "llm_calls") === 0 ? ["llm_calls", "facts"] : []),
};

function facts(stage: AdminSourcingStage): JourneyFact[] {
  const flagged = new Set(FLAGGED[stage.key]?.(stage) ?? []);
  return Object.entries(stage.stats ?? {})
    .filter(([, value]) => value !== null && value !== "")
    .map(([name, value]) => ({
      label: humanize(name),
      value:
        typeof value === "boolean"
          ? value
            ? "yes"
            : "no"
          : typeof value === "number"
            ? value.toLocaleString()
            : String(value),
      tone: flagged.has(name) ? "flag" : value === 0 ? "zero" : undefined,
    }));
}

function sourcingStatus(stage: AdminSourcingStage): StepStatus {
  if (stage.status === "failed") return "failed";
  if (stage.status === "running" || stage.status === "pending") return "running";
  if (stage.status === "skipped") return "skipped";
  if (stage.status === "not_reached") return "waiting";
  if (stage.key === "extraction" && stat(stage, "llm_calls") === 0) return "warn";
  if (
    stage.key === "gap_fill" &&
    (stat(stage, "refused") ?? 0) > 0 &&
    (stat(stage, "documents_added") ?? 0) === 0
  ) {
    return "warn";
  }
  return "ok";
}

const SOURCING_TITLE: Record<string, string> = {
  queue: "Waiting for a worker",
  discovery: "Finding company pages",
  crawl: "Reading the website",
  gap_fill: "Searching for missing pages",
  extraction: "Pulling facts with the LLM",
  jobs: "Checking job boards",
  save: "Saving the research",
};

function sourcingPlain(stage: AdminSourcingStage, status: StepStatus): string {
  if (status === "waiting") return "Not reached: the run stopped before this stage.";
  switch (stage.key) {
    case "queue":
      return `The run waited for a sourcing worker to claim it (${count(stat(stage, "attempts"), "attempt")}).`;
    case "discovery":
      return `Selected ${count(stat(stage, "pages_selected"), "page")} from ${count(stat(stage, "candidates_found"), "candidate")}; read ${count(stat(stage, "sitemaps_seen"), "sitemap")}.`;
    case "crawl":
      return `Fetched ${stat(stage, "fetched_pages") ?? "?"} of ${count(stat(stage, "planned_pages"), "planned page")}, ${count(stat(stage, "total_clean_chars"), "character")} of text.`;
    case "gap_fill":
      return `Olostep made ${stat(stage, "calls") ?? "?"} of ${count(stat(stage, "max_calls"), "allowed call")}; ${count(stat(stage, "documents_added"), "page")} added, ${stat(stage, "documents_replaced") ?? "?"} replaced.`;
    case "extraction":
      return stat(stage, "llm_calls") === 0
        ? "Finished without calling the LLM, so no facts came from the pages."
        : `${count(stat(stage, "llm_calls"), "LLM call")}, ${count(stat(stage, "facts"), "fact")} kept.`;
    case "jobs":
      return status === "skipped"
        ? "No job board result was recorded."
        : "Read the linked job boards.";
    case "save":
      return "Documents, facts and evidence were committed in one transaction.";
    default:
      return stage.label;
  }
}

export class StepCounter {
  private next = 1;
  take() {
    return this.next++;
  }
}

export function sourcingSteps(
  run: AdminSourcingRun,
  {
    phase,
    base,
    onClock,
    counter,
  }: { phase: number; base: number; onClock: boolean; counter: StepCounter },
): JourneyStep[] {
  const at = (iso?: string | null) => (iso ? Date.parse(iso) - base : null);
  const byKey = new Map(run.stages.map((stage) => [stage.key, stage]));
  return run.stages.map((stage) => {
    const status = sourcingStatus(stage);
    let start = onClock ? at(stage.started_at) : null;
    let duration = stage.duration_ms ?? null;
    let timing: Timing = duration === null ? "none" : "recorded";
    if (stage.key === "gap_fill" && duration === null && onClock) {
      const crawlEnd = at(byKey.get("crawl")?.finished_at);
      const extractStart = at(byKey.get("extraction")?.started_at);
      if (crawlEnd !== null && extractStart !== null && extractStart > crawlEnd) {
        start = crawlEnd;
        duration = extractStart - crawlEnd;
        timing = "estimated";
      }
    }
    const failed = status === "failed";
    return {
      n: counter.take(),
      key: stage.key,
      phase,
      service: "sourcing",
      status,
      title: SOURCING_TITLE[stage.key] ?? stage.label,
      plain: sourcingPlain(stage, status),
      start: timing === "none" ? null : start,
      duration,
      timing,
      endpoint: stage.key === "gap_fill" ? "provider: olostep" : undefined,
      error:
        failed && run.error_code
          ? { code: run.error_code, message: run.error_message ?? "The sourcing run failed here." }
          : undefined,
      facts: facts(stage),
      notes: [
        ...(stage.warnings ?? []).map((warning) => `Warning: ${warning}`),
        ...(stage.notes ?? []).filter((note) => !(failed && note === run.error_code)),
        ...(timing === "estimated"
          ? [
              "This stage does not record its own time; the bar shows the gap between the stages around it.",
            ]
          : []),
      ],
    };
  });
}

const COLLECTORS = [
  {
    stage: "people",
    category: "people",
    title: "Getting people",
    endpoint: "POST /v1/company-people/runs",
  },
  {
    stage: "signals",
    category: "news",
    title: "Getting news",
    endpoint: "POST /v1/company-signals/runs",
  },
] as const;

export function collectorSteps(
  diagnostics: AdminResearchDiagnostics,
  { phase, start, counter }: { phase: number; start: number | null; counter: StepCounter },
): JourneyStep[] {
  const timings = new Map(diagnostics.stage_timings.map((item) => [item.stage, item.duration_ms]));
  const errors = new Map(diagnostics.errors.map((error) => [error.category, error]));
  const steps: JourneyStep[] = [];
  for (const collector of COLLECTORS) {
    if (!timings.has(collector.stage)) continue;
    const error = errors.get(collector.category);
    const notCollected = diagnostics.not_collected?.[collector.category];
    const duration = timings.get(collector.stage) ?? null;
    const status: StepStatus = error ? "failed" : notCollected ? "skipped" : "ok";
    const items = diagnostics.coverage.find((item) => item.category === collector.category)?.items;
    steps.push({
      n: counter.take(),
      key: collector.stage,
      phase,
      service: "api",
      status,
      title: collector.title,
      plain: error
        ? (error.explanation?.split(". ")[0] ?? error.message) + "."
        : notCollected
          ? humanize(notCollected) + "."
          : `Collected ${count(items ?? null, "item")}.`,
      start: duration === null ? null : start,
      duration,
      timing: duration === null ? "none" : "recorded",
      alongside: steps.length ? steps[0].n : undefined,
      endpoint: collector.endpoint,
      error: error
        ? { code: error.error_type ?? "collection_failed", message: error.message }
        : undefined,
      facts: [
        { label: "Called from", value: "inroad-api worker" },
        { label: "Answered by", value: `${error?.service ?? "inroad-sourcing"}` },
        { label: "Items", value: String(items ?? 0), tone: items ? undefined : "zero" },
      ],
      notes: error?.explanation ? [error.explanation] : [],
      fix: error?.fix ? { text: error.fix, settings: error.fix_settings ?? [] } : undefined,
    });
  }
  return steps;
}
