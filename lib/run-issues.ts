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

/** What went wrong in a run, and the one-line verdict built from it. */

export type Severity = "failed" | "warn" | "expected";

export type Issue = {
  severity: Severity;
  title: string;
  body: string;
  fix?: JourneyFix;
  steps: number[];
};

export type Verdict = { tone: "failed" | "warn" | "ok"; title: string; body: string };

const FOUND = new Set(["found_verified", "found_uncertain"]);
const SEVERITY_RANK: Record<Severity, number> = { failed: 0, warn: 1, expected: 2 };

export function stepFor(journey: Journey, key: string) {
  return journey.steps.find((step) => step.key === key);
}

function listNames(names: string[]) {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

export function findIssues(run: AdminRunDetail, journey: Journey): Issue[] {
  const issues: Issue[] = [];
  const diagnostics = run.research;

  if (diagnostics) {
    const groups = new Map<string, typeof diagnostics.errors>();
    for (const error of diagnostics.errors) {
      const key = error.error_type ?? error.message;
      groups.set(key, [...(groups.get(key) ?? []), error]);
    }
    const stepOf = (category: string) =>
      stepFor(journey, category === "news" ? "signals" : category)?.n ?? Infinity;
    for (const [type, group] of groups) {
      const errors = [...group].sort((a, b) => stepOf(a.category) - stepOf(b.category));
      const names = errors.map((error, index) =>
        index === 0 ? humanize(error.category) : humanize(error.category).toLowerCase(),
      );
      const steps = errors.map((error) => stepOf(error.category)).filter(Number.isFinite);
      const blocked = type === "SourcingAuthError";
      const settings = [...new Set(errors.flatMap((error) => error.fix_settings ?? []))];
      issues.push({
        severity: "failed",
        title: `${listNames(names)} ${blocked ? (names.length > 1 ? "were blocked" : "was blocked") : "collection failed"}`,
        body: errors[0].explanation ?? errors[0].message,
        fix: errors[0].fix ? { text: errors[0].fix, settings } : undefined,
        steps,
      });
    }
    const sourcing = diagnostics.sourcing_run;
    if (sourcing?.status === "failed") {
      const stopped = journey.steps.find(
        (step) => step.service === "sourcing" && step.status === "failed",
      );
      issues.push({
        severity: "failed",
        title: `Sourcing stopped${stopped ? ` at "${stopped.title}"` : ""}`,
        body:
          [sourcing.error_code, sourcing.error_message].filter(Boolean).join(": ") ||
          "The sourcing run failed.",
        steps: stopped ? [stopped.n] : [],
      });
    }
    const extraction = stepFor(journey, "extraction");
    if (extraction?.status === "warn") {
      issues.push({
        severity: "warn",
        title: "Extraction made no LLM calls",
        body: "The extraction stage finished with 0 LLM calls and 0 tokens, so no facts came from the pages read. That is expected with fixture extraction or when no page had enough text to send; otherwise check the extraction provider and its budget.",
        steps: [extraction.n],
      });
    }
    const empty = diagnostics.coverage.filter(
      (item) => item.status === "not_found" || item.status === "not_researched",
    );
    if (empty.length) {
      const crawl = stepFor(journey, "crawl");
      const pages = crawl?.facts.find((fact) => fact.label === "Fetched pages")?.value;
      const chars = crawl?.facts.find((fact) => fact.label === "Total clean chars")?.value;
      const boardsOff = diagnostics.coverage.some(
        (item) => item.category === "job_openings" && /turned off/i.test(item.reason ?? ""),
      );
      issues.push({
        severity: "expected",
        title:
          pages === "1" ? "The website had little to read" : "Some categories had nothing to find",
        body:
          `${empty.length} of ${diagnostics.coverage.length} categories found nothing on the pages read.` +
          (pages
            ? ` The crawl read ${pages} ${pages === "1" ? "page" : "pages"}${chars ? `, ${chars} characters` : ""}.`
            : ""),
        fix: boardsOff
          ? {
              text: "Nothing is broken. Turn on job board ingestion in inroad-sourcing if openings matter.",
              settings: ["JOB_INGESTION_ENABLED"],
            }
          : { text: "Nothing is broken.", settings: [] },
        steps: crawl ? [crawl.n] : [],
      });
    }
  } else if (run.status === "failed") {
    const failed = journey.steps.filter((step) => step.status === "failed");
    issues.push({
      severity: "failed",
      title: failed.length ? `The run failed at "${failed[0].title}"` : "The run failed",
      body:
        [run.error_code, run.error].filter(Boolean).join(": ") || "No error message was stored.",
      steps: failed.map((step) => step.n),
    });
  }
  return issues.sort((a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity]);
}

export function categoriesFound(run: AdminRunDetail) {
  const coverage = run.research?.coverage ?? [];
  return {
    found: coverage.filter((item) => FOUND.has(item.status)).length,
    total: coverage.length,
  };
}

export function buildVerdict(run: AdminRunDetail, issues: Issue[]): Verdict {
  const body =
    issues.map((issue) => `${issue.title}.`).join(" ") ||
    "Every stage that ran finished without a recorded problem.";
  const { found, total } = categoriesFound(run);
  if (run.status === "failed" || run.research?.sourcing_run?.status === "failed") {
    return { tone: "failed", title: "The run failed.", body };
  }
  if (run.research && total && found === 0) {
    return {
      tone: "warn",
      title: "The request finished, but the user got no usable research.",
      body,
    };
  }
  if (run.partial || issues.some((issue) => issue.severity !== "expected")) {
    return { tone: "warn", title: "The request finished with gaps.", body };
  }
  return { tone: "ok", title: "The request finished without errors.", body };
}
