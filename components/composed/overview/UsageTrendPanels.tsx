import Link from "next/link";

import { PanelUnavailable } from "@/components/composed/ReadState";
import { TimeChart } from "@/components/ui/charts/TimeChart";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { Panel } from "@/components/ui/Panel";
import { formatDay } from "@/lib/format";
import type { AdminLLMUsageOverview, AdminSourcingStats } from "@/lib/types/operations";

function DetailsLink() {
  return (
    <Link
      href="/llm"
      className="inline-flex items-center gap-1.5 text-sm font-sans-semibold text-signal-teal hover:text-signal-teal-hover"
    >
      Details <ArrowRightIcon />
    </Link>
  );
}

/** One credit per billable Olostep request; cache hits are free. Users are
 * the research they start (gap filling), the system is background discovery. */
export function OlostepCreditsPanel({ sourcing }: { sourcing: AdminSourcingStats | null }) {
  return (
    <Panel
      title="Olostep credits"
      description="Credits used per day, UTC. One credit per billable request."
      meta={<DetailsLink />}
    >
      {sourcing ? (
        <TimeChart
          kind="stacked"
          emptyMessage="No Olostep credits used in this range."
          series={[
            { key: "users", label: "Used by users", color: "teal" },
            { key: "system", label: "Used by the system", color: "amber" },
          ]}
          points={sourcing.olostep.daily.map((point) => ({
            bucket: point.bucket_start,
            label: formatDay(point.bucket_start),
            users: point.research_requests,
            system: point.discovery_requests,
          }))}
        />
      ) : (
        <PanelUnavailable service="Sourcing" />
      )}
    </Panel>
  );
}

/** Model tokens per day, split into the two document readers and the rest. */
export function ModelUsagePanel({ llm }: { llm: AdminLLMUsageOverview | null }) {
  const daily = (purpose: string) =>
    new Map(
      (llm?.by_purpose?.find((row) => row.purpose === purpose)?.daily ?? []).map((point) => [
        new Date(point.bucket_start).toISOString().slice(0, 10),
        point.input_tokens + point.output_tokens,
      ]),
    );
  const resume = daily("resume_parse");
  const careerArc = daily("career_arc_parse");
  return (
    <Panel
      title="Model token usage"
      description="Tokens used per day by feature, UTC."
      meta={<DetailsLink />}
    >
      {llm ? (
        <TimeChart
          kind="stacked"
          emptyMessage="No model usage in this range."
          series={[
            { key: "resume", label: "Resume parsing", color: "teal" },
            { key: "careerArc", label: "Career Arc documents", color: "amber" },
            { key: "other", label: "Other features", color: "tealSoft" },
          ]}
          points={llm.daily.map((point) => {
            const day = new Date(point.bucket_start).toISOString().slice(0, 10);
            const total = point.input_tokens + point.output_tokens;
            const resumeTokens = resume.get(day) ?? 0;
            const careerArcTokens = careerArc.get(day) ?? 0;
            return {
              bucket: point.bucket_start,
              label: formatDay(point.bucket_start),
              resume: resumeTokens,
              careerArc: careerArcTokens,
              other: Math.max(0, total - resumeTokens - careerArcTokens),
            };
          })}
        />
      ) : (
        <PanelUnavailable service="Model usage" />
      )}
    </Panel>
  );
}
