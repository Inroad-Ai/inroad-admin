import { formatDuration, humanize } from "@/lib/format";
import { collectorSteps, sourcingSteps, StepCounter } from "@/lib/run-journey-sourcing";
import {
  worst,
  type AdminResearchDiagnostics,
  type AdminRunDetail,
  type Journey,
  type JourneyPhase,
  type JourneyStep,
  type StepStatus,
} from "@/lib/run-journey-types";

export * from "@/lib/run-journey-types";

// Sourcing's stage clock and inroad-api's timer are separate; allow for skew.
const CLOCK_TOLERANCE_MS = 250;

function phase(id: number, name: string, steps: JourneyStep[]): JourneyPhase {
  const clocked = steps.filter((step) => step.start !== null && step.duration !== null);
  const duration = clocked.length
    ? Math.max(...clocked.map((step) => step.start! + step.duration!)) -
      Math.min(...clocked.map((step) => step.start!))
    : null;
  return {
    id,
    name,
    status: worst(steps.map((step) => step.status)),
    duration,
    services: [...new Set(steps.map((step) => step.service))],
    steps,
  };
}

function finish(phases: JourneyPhase[], minimumTotal: number, clockNote: string | null): Journey {
  const steps = phases.flatMap((item) => item.steps);
  const ends = steps
    .filter((step) => step.start !== null && step.duration !== null)
    .map((step) => step.start! + step.duration!);
  return {
    total: Math.max(1, minimumTotal, ...ends),
    phases: phases.filter((item) => item.steps.length),
    steps,
    clockNote,
  };
}

export function researchJourney(
  run: AdminRunDetail,
  diagnostics: AdminResearchDiagnostics,
): Journey {
  const counter = new StepCounter();
  const timings = new Map(diagnostics.stage_timings.map((item) => [item.stage, item.duration_ms]));
  const researchMs = timings.get("research") ?? null;
  const sourcing = diagnostics.sourcing_run ?? null;
  const sourcingMs = sourcing?.duration_ms ?? null;
  const onClock = Boolean(
    sourcing &&
    !diagnostics.research_reused &&
    !run.from_cache &&
    sourcingMs !== null &&
    researchMs !== null &&
    sourcingMs <= researchMs + CLOCK_TOLERANCE_MS,
  );
  const phases: JourneyPhase[] = [];
  let clockNote: string | null = null;

  const researchCall = (n: number): JourneyStep => ({
    n,
    key: "research",
    phase: 1,
    service: "api",
    status: run.partial && !diagnostics.errors.length ? "warn" : "ok",
    title: "Research call to inroad-sourcing",
    plain: "Time inroad-api spent on the whole research call, including waiting for sourcing.",
    start: researchMs === null ? null : 0,
    duration: researchMs,
    timing: researchMs === null ? "none" : "recorded",
    endpoint: "POST /v1/company-research, then poll and GET /dossier",
    facts: [],
    notes: [],
  });

  if (sourcing && onClock) {
    const base = Date.parse(sourcing.created_at);
    phases.push(
      phase(
        1,
        "Research the company website",
        sourcingSteps(sourcing, { phase: 1, base, onClock, counter }),
      ),
    );
    const wait = researchMs! - sourcingMs!;
    phases.push(
      phase(2, "Read the result back", [
        {
          n: counter.take(),
          key: "read_back",
          phase: 2,
          service: "api",
          status: "ok",
          title: "Waiting for the result and reading it",
          plain:
            "inroad-api polls the run until it finishes, then reads the dossier. Derived from the research call time minus the sourcing run's own time.",
          start: sourcingMs,
          duration: Math.max(0, wait),
          timing: "derived",
          endpoint: `GET /v1/company-research/${sourcing.id}, then /dossier`,
          facts: [
            { label: "Research call", value: formatDuration(researchMs) },
            { label: "Sourcing run", value: formatDuration(sourcingMs) },
          ],
          notes: [],
        },
      ]),
    );
    clockNote =
      "Clock starts when inroad-sourcing created the run; the API's hand-off before that is not timed.";
  } else {
    const steps = [researchCall(counter.take())];
    if (sourcing) {
      steps.push(...sourcingSteps(sourcing, { phase: 1, base: 0, onClock: false, counter }));
      clockNote = diagnostics.research_reused
        ? "This request reused an earlier sourcing run. Its stages are listed with their own times, not placed on this request's clock."
        : "Sourcing's stages are listed with their own times; they could not be lined up with inroad-api's clock.";
    } else {
      clockNote = diagnostics.sourcing_run_id
        ? `Sourcing's own stages could not be loaded (${diagnostics.sourcing_run_unavailable ?? "unknown"}).`
        : "This run has no linked sourcing run.";
    }
    phases.push(phase(1, "Research the company website", steps));
  }

  phases.push(
    phase(
      3,
      "Collect people and news",
      collectorSteps(diagnostics, { phase: 3, start: researchMs, counter }),
    ),
  );
  phases.push(
    phase(4, "Save for the user", [
      {
        n: counter.take(),
        key: "save_for_user",
        phase: 4,
        service: "api",
        status: "ok",
        title: "Apply enrichment and save",
        plain:
          "inroad-api applied the user's Apollo and Hunter overlay and saved the company. Not timed; the saved record shows it finished.",
        start: null,
        duration: null,
        timing: "none",
        facts: [{ label: "Saved", value: new Date(run.created_at).toISOString() }],
        notes: [],
      },
    ]),
  );
  // Renumber phases so the stepper reads 1..n even when one is skipped.
  const kept = phases.filter((item) => item.steps.length);
  kept.forEach((item, index) => {
    item.id = index + 1;
    item.steps.forEach((step) => (step.phase = index + 1));
  });
  return finish(kept, run.elapsed_ms ?? 0, clockNote);
}

export function pipelineJourney(run: AdminRunDetail): Journey {
  const steps = run.pipeline_steps ?? [];
  const startIso = run.started_at ?? steps[0]?.started_at ?? run.created_at;
  const base = Date.parse(startIso);
  const counter = new StepCounter();
  const journeySteps: JourneyStep[] = steps.map((step) => {
    const start = Date.parse(step.started_at) - base;
    const duration = step.finished_at
      ? Date.parse(step.finished_at) - Date.parse(step.started_at)
      : null;
    const status: StepStatus =
      step.status === "failed"
        ? "failed"
        : step.status === "succeeded" || step.finished_at
          ? "ok"
          : "running";
    return {
      n: counter.take(),
      key: step.id,
      phase: 1,
      service: "api",
      status,
      title: humanize(step.step_name),
      plain:
        status === "failed"
          ? (step.error ?? "This step failed.")
          : `Step ${humanize(step.status).toLowerCase()}.`,
      start,
      duration,
      timing: duration === null ? "none" : "recorded",
      error:
        status === "failed"
          ? {
              code: run.error_code ?? "step_failed",
              message: step.error ?? run.error ?? "No message was stored.",
            }
          : undefined,
      facts: [],
      notes: [],
    };
  });
  const runMs =
    run.started_at && run.finished_at
      ? Date.parse(run.finished_at) - Date.parse(run.started_at)
      : 0;
  return finish(
    [phase(1, `Run the ${humanize(run.kind).toLowerCase()} pipeline`, journeySteps)],
    runMs,
    null,
  );
}

export function buildJourney(run: AdminRunDetail): Journey {
  return run.research ? researchJourney(run, run.research) : pipelineJourney(run);
}
