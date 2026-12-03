import type { AdminHealthSample, AdminQueueStatus } from "@/lib/types/operations";

export type HealthTone = "ok" | "warn" | "down" | "unknown";

export type HealthSummary = {
  tone: HealthTone;
  title: string;
  detail: string;
  servicesOk: number;
  workersOk: number;
  queued: number;
};

/** One verdict from every service and worker. The worst state wins. */
export function summarizeHealth(
  health: AdminHealthSample[] | null,
  queues: AdminQueueStatus[] | null,
): HealthSummary {
  const down = health?.filter((sample) => sample.status === "down") ?? [];
  const degraded = health?.filter((sample) => sample.status === "degraded") ?? [];
  const idle = queues?.filter((queue) => !queue.worker_healthy) ?? [];
  const counts = {
    servicesOk: health?.filter((sample) => sample.status === "ok").length ?? 0,
    workersOk: (queues?.length ?? 0) - idle.length,
    queued: queues?.reduce((sum, queue) => sum + queue.depth, 0) ?? 0,
  };
  const problems = [
    ...down.map((sample) => `${sample.service} is down`),
    ...idle.map((queue) => `no worker on ${queue.queue}`),
    ...degraded.map((sample) => `${sample.service} is degraded`),
  ];
  if (down.length || idle.length) {
    return { ...counts, tone: "down", title: "Action required", detail: sentence(problems) };
  }
  if (degraded.length) {
    return { ...counts, tone: "warn", title: "Degraded", detail: sentence(problems) };
  }
  if (!health?.length || !queues) {
    return {
      ...counts,
      tone: "unknown",
      title: "System status unknown",
      detail: "Health samples or queue status could not be loaded.",
    };
  }
  return {
    ...counts,
    tone: "ok",
    title: "All systems operational",
    detail: "Every service and worker passed its last check.",
  };
}

// Service names keep their own case, so this starts however they do.
function sentence(problems: string[]) {
  return `${problems.join(", ")}.`;
}
