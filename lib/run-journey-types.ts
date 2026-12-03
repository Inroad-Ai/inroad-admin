import type { components } from "@/lib/api/schema";

export type AdminRunDetail = components["schemas"]["AdminRunDetail"];
export type AdminResearchDiagnostics = components["schemas"]["AdminResearchDiagnostics"];
export type AdminServiceError = components["schemas"]["AdminServiceError"];
export type AdminSourcingRun = components["schemas"]["AdminSourcingRun"];
export type AdminSourcingStage = components["schemas"]["AdminSourcingStage"];
export type AdminCoverageItem = components["schemas"]["AdminCoverageItem"];

export type StepStatus = "ok" | "warn" | "failed" | "skipped" | "running" | "waiting";
export type ServiceKey = "api" | "sourcing";
/** recorded: both ends stored; derived: computed from two stored timings;
 * estimated: the gap between neighbouring steps; none: not timed. */
export type Timing = "recorded" | "derived" | "estimated" | "none";

export type JourneyFact = { label: string; value: string; tone?: "flag" | "zero" };
export type JourneyFix = { text: string; settings: string[] };

export type JourneyStep = {
  n: number;
  key: string;
  phase: number;
  service: ServiceKey;
  status: StepStatus;
  title: string;
  plain: string;
  start: number | null;
  duration: number | null;
  timing: Timing;
  alongside?: number;
  endpoint?: string;
  error?: { code: string; message: string };
  facts: JourneyFact[];
  notes: string[];
  fix?: JourneyFix;
};

export type JourneyPhase = {
  id: number;
  name: string;
  status: StepStatus;
  duration: number | null;
  services: ServiceKey[];
  steps: JourneyStep[];
};

export type Journey = {
  total: number;
  phases: JourneyPhase[];
  steps: JourneyStep[];
  clockNote: string | null;
};

export const SERVICE_NAME: Record<ServiceKey, string> = {
  api: "inroad-api",
  sourcing: "inroad-sourcing",
};

const RANK: Record<StepStatus, number> = {
  failed: 5,
  warn: 4,
  running: 3,
  ok: 2,
  waiting: 1,
  skipped: 0,
};

export function worst(statuses: StepStatus[]): StepStatus {
  return statuses.reduce<StepStatus>(
    (current, status) => (RANK[status] > RANK[current] ? status : current),
    "skipped",
  );
}
