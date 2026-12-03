import type { StripStatus } from "@/components/ui/charts/StatusStrip";
import { formatDateTime } from "@/lib/format";
import type { AdminHealthSample } from "@/lib/types/operations";

export type HealthRange = "24h" | "7d";

const RANGE_MS: Record<HealthRange, number> = { "24h": 86_400_000, "7d": 7 * 86_400_000 };
const CELLS = 48;
const RANK: Record<StripStatus, number> = { none: 0, ok: 1, degraded: 2, down: 3 };

export type ServiceHistory = {
  cells: { key: string; status: StripStatus; title: string }[];
  /** Share of samples that were ok, 0 to 1. Null with no samples. */
  uptime: number | null;
  medianLatency: number | null;
  p95Latency: number | null;
  samples: number;
};

function percentile(sorted: number[], share: number) {
  if (!sorted.length) return null;
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * share))];
}

/** Folds one-minute samples into a fixed strip on the server, so a week of
 * history never reaches the browser. Each cell shows its worst sample. */
export function summarizeHistory(
  items: AdminHealthSample[],
  range: HealthRange,
  now = Date.now(),
): ServiceHistory {
  const start = now - RANGE_MS[range];
  const cellMs = RANGE_MS[range] / CELLS;
  const worst: StripStatus[] = Array.from({ length: CELLS }, () => "none");
  for (const item of items) {
    const index = Math.floor((new Date(item.checked_at).getTime() - start) / cellMs);
    if (index < 0 || index >= CELLS) continue;
    if (RANK[item.status] > RANK[worst[index]]) worst[index] = item.status;
  }
  const latencies = items
    .flatMap((item) => (item.latency_ms === null ? [] : [item.latency_ms]))
    .sort((a, b) => a - b);
  return {
    cells: worst.map((status, index) => {
      const at = new Date(start + index * cellMs).toISOString();
      return {
        key: at,
        status,
        title: `${formatDateTime(at, "UTC")}: ${status === "none" ? "no samples" : status}`,
      };
    }),
    uptime: items.length
      ? items.filter((item) => item.status === "ok").length / items.length
      : null,
    medianLatency: percentile(latencies, 0.5),
    p95Latency: percentile(latencies, 0.95),
    samples: items.length,
  };
}
