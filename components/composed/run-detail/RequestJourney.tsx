"use client";

import { useCallback, useEffect, useState } from "react";

import { Card } from "@/components/ui/Card";
import { formatDuration } from "@/lib/format";
import { type Journey, type JourneyStep, SERVICE_NAME } from "@/lib/run-journey";

import { durationText, ESTIMATED_BAR, QUIET, scrollTo, tickLabel, tickStep } from "./journey-scale";
import { JourneyPhases } from "./JourneyPhases";
import { JourneyStepDetail } from "./JourneyStepDetail";
import {
  PILL_BASE,
  SERVICE_BAR,
  SERVICE_TAG,
  STATUS_LABEL,
  STATUS_PILL,
  TAG_BASE,
} from "./run-styles";
import { StatusIcon } from "./StatusIcon";

export function RequestJourney({ journey }: { journey: Journey }) {
  const [open, setOpen] = useState<Set<number>>(() => new Set());
  const [problemsOnly, setProblemsOnly] = useState(false);
  const [flash, setFlash] = useState<number | null>(null);
  const pct = (ms: number) => (ms / journey.total) * 100;
  const step = tickStep(journey.total);
  const ticks: number[] = [];
  for (let at = 0; at < journey.total - step * 0.4; at += step) ticks.push(at);
  ticks.push(journey.total);
  const allOpen = open.size === journey.steps.length && journey.steps.length > 0;
  const services = [...new Set(journey.steps.map((item) => item.service))];

  const goToStep = useCallback(
    (n: number) => {
      const target = journey.steps.find((item) => item.n === n);
      if (!target) return;
      if (QUIET.has(target.status)) setProblemsOnly(false);
      setOpen((current) => new Set(current).add(n));
      setFlash(n);
      window.requestAnimationFrame(() => scrollTo(`step-${n}`));
    },
    [journey.steps],
  );

  useEffect(() => {
    function onClick(event: MouseEvent) {
      const link = (event.target as Element | null)?.closest<HTMLElement>("[data-goto-step]");
      if (!link) return;
      event.preventDefault();
      const n = Number(link.dataset.gotoStep);
      window.history.replaceState(null, "", `#step-${n}`);
      goToStep(n);
    }
    document.addEventListener("click", onClick);
    const fromHash = /^#step-(\d+)$/.exec(window.location.hash);
    if (fromHash) goToStep(Number(fromHash[1]));
    return () => document.removeEventListener("click", onClick);
  }, [goToStep]);

  useEffect(() => {
    if (flash === null) return;
    const timer = window.setTimeout(() => setFlash(null), 1600);
    return () => window.clearTimeout(timer);
  }, [flash]);

  function toggle(n: number) {
    setOpen((current) => {
      const next = new Set(current);
      if (next.has(n)) next.delete(n);
      else next.add(n);
      return next;
    });
  }

  return (
    <Card as="section" padding="none" aria-labelledby="journey-title">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-line px-5 py-4">
        <h2 id="journey-title" className="text-base font-sans-semibold tracking-heading">
          Request journey
        </h2>
        <p className="text-sm text-ink-muted">
          Every step, in the order it ran. Select a step for details.
        </p>
      </div>

      <JourneyPhases phases={journey.phases} />

      <div className="flex flex-wrap items-center gap-2 px-5 pt-3">
        <button
          type="button"
          aria-pressed={problemsOnly}
          onClick={() => setProblemsOnly((value) => !value)}
          className={`h-8 rounded-full border px-3 text-xs font-sans-bold transition duration-fast ${problemsOnly ? "border-error bg-error-subtle text-error" : "border-ink/15 bg-ink/5 text-ink hover:bg-ink/10"}`}
        >
          Problems only
        </button>
        <button
          type="button"
          onClick={() =>
            setOpen(allOpen ? new Set() : new Set(journey.steps.map((item) => item.n)))
          }
          className="h-8 rounded-full border border-ink/15 bg-ink/5 px-3 text-xs font-sans-bold text-ink transition duration-fast hover:bg-ink/10"
        >
          {allOpen ? "Collapse all" : "Expand all"}
        </button>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-2xs text-ink-faint md:ml-auto">
          {services.map((service) => (
            <span key={service} className="inline-flex items-center gap-1.5">
              <span className={`h-1.5 w-3.5 rounded-sm ${SERVICE_BAR[service]}`} />
              {SERVICE_NAME[service]}
            </span>
          ))}
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-3.5 rounded-sm bg-error" />
            failed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-3.5 rounded-sm opacity-50 bg-signal-teal" />
            derived
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-1.5 w-3.5 rounded-sm border border-signal-amber"
              style={ESTIMATED_BAR}
            />
            estimated
          </span>
        </div>
      </div>
      {journey.clockNote ? (
        <p className="px-5 pt-2 text-xs text-ink-faint">{journey.clockNote}</p>
      ) : null}

      <div className="px-5 pb-5">
        <div className="hidden grid-cols-[1.875rem_minmax(0,1fr)] gap-x-2.5 pt-3 md:grid">
          <span />
          <div className="grid grid-cols-[minmax(0,1fr)_36%_4.5rem] gap-3.5 px-2.5">
            <span />
            <div className="relative h-3.5">
              {ticks.map((at, index) => (
                <span
                  key={at}
                  className={`absolute top-0 whitespace-nowrap font-mono text-2xs text-ink-faint ${index === 0 ? "" : index === ticks.length - 1 ? "-translate-x-full" : "-translate-x-1/2"}`}
                  style={{ left: `${pct(at)}%` }}
                >
                  {index === ticks.length - 1 ? formatDuration(at) : tickLabel(at)}
                </span>
              ))}
            </div>
            <span />
          </div>
        </div>

        {journey.phases.map((phase) => {
          const visible = problemsOnly
            ? phase.steps.filter((item) => !QUIET.has(item.status))
            : phase.steps;
          if (!visible.length) return null;
          return (
            <div key={phase.id} id={`phase-${phase.id}`} className="mt-3 scroll-mt-4">
              <div className="flex flex-wrap items-center gap-2.5 rounded-nest border border-line bg-surface-raised px-2.5 py-2">
                <span className="rounded-sm border border-line bg-surface px-1.5 py-px font-mono text-2xs font-sans-semibold text-ink-muted">
                  Phase {phase.id}
                </span>
                <h3 className="text-sm font-sans-semibold">{phase.name}</h3>
                {phase.services.map((service) => (
                  <span key={service} className={`${TAG_BASE} ${SERVICE_TAG[service]}`}>
                    {SERVICE_NAME[service]}
                  </span>
                ))}
                <span className="ml-auto flex items-center gap-2">
                  <span className={`${PILL_BASE} ${STATUS_PILL[phase.status]}`}>
                    {STATUS_LABEL[phase.status]}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-ink-muted">
                    {phase.duration === null ? "not timed" : formatDuration(phase.duration)}
                  </span>
                </span>
              </div>
              <ol className="pt-1">
                {visible.map((item, index) => {
                  const isOpen = open.has(item.n);
                  const first = index === 0;
                  const last = index === visible.length - 1;
                  return (
                    <li
                      key={item.n}
                      id={`step-${item.n}`}
                      className="grid scroll-mt-4 grid-cols-[1.875rem_minmax(0,1fr)] gap-x-2.5"
                    >
                      <div className="relative row-span-2 flex justify-center pt-2.5">
                        {visible.length > 1 ? (
                          <span
                            aria-hidden="true"
                            className={`absolute left-1/2 w-0.5 -translate-x-1/2 bg-line ${first ? "top-5" : "top-0"} ${last ? "h-5" : "bottom-0"}`}
                          />
                        ) : null}
                        <span className="relative rounded-full bg-surface">
                          <StatusIcon status={item.status} />
                        </span>
                      </div>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`step-${item.n}-detail`}
                        onClick={() => toggle(item.n)}
                        className={`grid w-full grid-cols-[minmax(0,1fr)_4.5rem] items-center gap-x-3.5 gap-y-2 rounded-nest border px-2.5 py-2 text-left transition duration-fast md:grid-cols-[minmax(0,1fr)_36%_4.5rem] ${isOpen ? "border-line bg-surface-raised" : "border-transparent hover:bg-surface-raised"} ${flash === item.n ? "run-step-flash" : ""}`}
                      >
                        <div className="min-w-0">
                          <div className="flex min-w-0 flex-wrap items-center gap-2">
                            <span className="font-mono text-2xs text-ink-faint">
                              {String(item.n).padStart(2, "0")}
                            </span>
                            <span
                              className={`text-sm font-sans-semibold ${item.status === "failed" ? "text-error" : item.status === "skipped" || item.status === "waiting" ? "text-ink-muted" : ""}`}
                            >
                              {item.title}
                            </span>
                            <span className={`${TAG_BASE} ${SERVICE_TAG[item.service]}`}>
                              {item.service === "api" ? "api" : "sourcing"}
                            </span>
                            {item.alongside ? (
                              <span className={`${TAG_BASE} border border-line text-ink-muted`}>
                                alongside {item.alongside}
                              </span>
                            ) : null}
                            <span
                              aria-hidden="true"
                              className={`text-2xs text-ink-faint transition-transform duration-fast ${isOpen ? "rotate-90" : ""}`}
                            >
                              ▶
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-ink-muted">{item.plain}</p>
                        </div>
                        <div className="relative col-span-full row-start-2 h-2.5 rounded-sm bg-surface-raised md:col-span-1 md:row-start-auto">
                          {item.start !== null && item.duration !== null ? (
                            <span
                              className={`absolute inset-y-0 min-w-[3px] rounded-sm ${item.status === "failed" ? "bg-error" : item.timing === "estimated" ? "border border-signal-amber" : SERVICE_BAR[item.service]} ${item.timing === "derived" ? "opacity-50" : ""}`}
                              style={{
                                left: `${pct(item.start)}%`,
                                width: `${pct(Math.max(item.duration, journey.total * 0.004))}%`,
                                ...(item.timing === "estimated" && item.status !== "failed"
                                  ? ESTIMATED_BAR
                                  : {}),
                              }}
                            />
                          ) : null}
                        </div>
                        <div
                          className={`row-start-1 text-right font-mono text-xs tabular-nums md:row-start-auto ${item.status === "failed" ? "text-error" : "text-ink-muted"}`}
                          style={{ gridColumnStart: -2 }}
                        >
                          {durationText(item)}
                          {item.start !== null ? (
                            <small className="block text-2xs text-ink-faint">
                              at {(item.start / 1000).toFixed(2)} s
                            </small>
                          ) : null}
                        </div>
                      </button>
                      <JourneyStepDetail step={item} open={isOpen} />
                    </li>
                  );
                })}
              </ol>
            </div>
          );
        })}
        {!journey.steps.length ? (
          <p className="mt-4 text-sm text-ink-muted">
            This run recorded no steps. It may have failed before its first step started.
          </p>
        ) : null}
      </div>
    </Card>
  );
}
