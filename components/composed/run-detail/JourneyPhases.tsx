import { formatDuration } from "@/lib/format";
import type { JourneyPhase } from "@/lib/run-journey";

import { scrollTo } from "./journey-scale";
import { PILL_BASE, STATUS_LABEL, STATUS_PILL } from "./run-styles";

/** The numbered phase strip above the steps; each phase scrolls to its steps. */
export function JourneyPhases({ phases }: { phases: JourneyPhase[] }) {
  if (phases.length < 2) return null;
  return (
    <ol
      className="grid gap-3 border-b border-line px-5 py-5 md:gap-0"
      style={{ gridTemplateColumns: `repeat(${phases.length}, minmax(0, 1fr))` }}
    >
      {phases.map((phase, index) => (
        <li key={phase.id} className="relative min-w-0 max-md:col-span-full">
          {index > 0 ? (
            <span
              aria-hidden="true"
              className={`absolute right-1/2 top-[0.9rem] hidden h-0.5 w-full md:block ${phase.status === "failed" ? "bg-error/60" : "bg-line"}`}
            />
          ) : null}
          <button
            type="button"
            onClick={() => scrollTo(`phase-${phase.id}`)}
            className="group relative flex w-full items-center gap-3 text-left md:flex-col md:gap-1.5 md:px-1.5 md:text-center"
          >
            <span
              className={`relative z-10 grid h-[1.875rem] w-[1.875rem] shrink-0 place-items-center rounded-full border-2 bg-surface font-mono text-xs font-sans-semibold ${phase.status === "failed" ? "border-error bg-error-subtle text-error" : phase.status === "warn" ? "border-warning text-warning" : phase.status === "skipped" ? "border-dashed border-ink-faint text-ink-faint" : "border-success text-success"}`}
            >
              {phase.id}
            </span>
            <span className="text-sm font-sans-semibold leading-tight group-hover:underline">
              {phase.name}
            </span>
            <span className="ml-auto flex flex-wrap items-center gap-1.5 md:ml-0 md:justify-center">
              <span className={`${PILL_BASE} ${STATUS_PILL[phase.status]}`}>
                {STATUS_LABEL[phase.status]}
              </span>
              <span className="font-mono text-2xs text-ink-faint">
                {phase.duration === null ? "not timed" : formatDuration(phase.duration)}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}
