import { formatDuration } from "@/lib/format";
import type { JourneyStep } from "@/lib/run-journey";

export const QUIET = new Set(["ok", "skipped", "waiting"]);
export const ESTIMATED_BAR = {
  backgroundImage:
    "repeating-linear-gradient(135deg, rgb(var(--color-signal-amber)) 0 4px, transparent 4px 8px)",
};

export function tickStep(total: number) {
  if (total <= 1_000) return 200;
  if (total <= 3_000) return 500;
  if (total <= 10_000) return 2_000;
  if (total <= 60_000) return 10_000;
  return 60_000;
}

export function tickLabel(ms: number) {
  if (ms === 0) return "0";
  return ms < 60_000
    ? `${(ms / 1000).toFixed(ms % 1000 ? 1 : 0)} s`
    : `${Math.round(ms / 60_000)} min`;
}

export function durationText(step: JourneyStep) {
  if (step.duration === null) return step.status === "skipped" ? "skipped" : "not timed";
  return `${step.timing === "estimated" ? "~" : ""}${formatDuration(step.duration)}`;
}

export function scrollTo(id: string) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document
    .getElementById(id)
    ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
}
