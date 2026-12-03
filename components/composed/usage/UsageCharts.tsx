import { PanelUnavailable } from "@/components/composed/ReadState";
import { TimeChart } from "@/components/ui/charts/TimeChart";
import { Panel } from "@/components/ui/Panel";
import { formatDay } from "@/lib/format";
import type { AdminLLMUsageOverview, AdminSourcingStats } from "@/lib/types/operations";

export function TokenChart({ llm }: { llm: AdminLLMUsageOverview }) {
  return (
    <Panel title="Model tokens" description="Input and output tokens per day, UTC.">
      <TimeChart
        kind="stacked"
        emptyMessage="No model usage in this range."
        series={[
          { key: "input", label: "Input", color: "teal" },
          { key: "output", label: "Output", color: "amber" },
        ]}
        points={llm.daily.map((point) => ({
          bucket: point.bucket_start,
          label: formatDay(point.bucket_start),
          input: point.input_tokens,
          output: point.output_tokens,
        }))}
      />
    </Panel>
  );
}

export function OlostepRequestChart({ sourcing }: { sourcing: AdminSourcingStats | null }) {
  return (
    <Panel title="Olostep requests" description="Billable calls per day by workload, UTC.">
      {sourcing ? (
        <TimeChart
          kind="stacked"
          emptyMessage="No Olostep requests in this range."
          series={[
            { key: "research", label: "Research", color: "teal" },
            { key: "discovery", label: "Discovery", color: "amber" },
          ]}
          points={sourcing.olostep.daily.map((point) => ({
            bucket: point.bucket_start,
            label: formatDay(point.bucket_start),
            research: point.research_requests,
            discovery: point.discovery_requests,
          }))}
        />
      ) : (
        <PanelUnavailable service="Sourcing" />
      )}
    </Panel>
  );
}

export function OlostepReliabilityChart({ sourcing }: { sourcing: AdminSourcingStats }) {
  return (
    <Panel
      title="Olostep cache and failures"
      description="Calls avoided by the cache, and calls that failed, per day."
    >
      <TimeChart
        kind="stacked"
        emptyMessage="No cache hits or failures in this range."
        series={[
          { key: "cache", label: "Cache hits", color: "teal" },
          { key: "failures", label: "Failures", color: "rose" },
        ]}
        points={sourcing.olostep.daily.map((point) => ({
          bucket: point.bucket_start,
          label: formatDay(point.bucket_start),
          cache: point.cache_hits,
          failures: point.failures,
        }))}
      />
    </Panel>
  );
}
