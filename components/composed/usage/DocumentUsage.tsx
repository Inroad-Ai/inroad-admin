import { EmptyReadState } from "@/components/composed/ReadState";
import { TimeChart } from "@/components/ui/charts/TimeChart";
import { CounterList } from "@/components/ui/DetailList";
import { Meter } from "@/components/ui/Meter";
import { Panel } from "@/components/ui/Panel";
import { CellStack, Table, Td, Th, Tr } from "@/components/ui/Table";
import {
  formatCompact,
  formatDay,
  formatElapsed,
  formatNumber,
  formatRatio,
  humanize,
} from "@/lib/format";
import type { AdminLLMUsageOverview } from "@/lib/types/operations";

type Purpose = NonNullable<AdminLLMUsageOverview["by_purpose"]>[number];

/** Product names for the purposes usage events record. */
export const PURPOSES: Record<string, { label: string; detail: string }> = {
  resume_parse: {
    label: "Resume parsing",
    detail: "Reading an uploaded resume into the profile.",
  },
  career_arc_parse: {
    label: "Career Arc documents",
    detail: "Reading a long career document into roles and stories.",
  },
  company_research: { label: "Company research", detail: "Research dossiers." },
  company_match: { label: "Company matching", detail: "Scoring companies against a profile." },
  outreach_draft: { label: "Outreach drafts", detail: "Writing outreach messages." },
};

export const purposeLabel = (purpose: string) => PURPOSES[purpose]?.label ?? humanize(purpose);

const EMPTY: Omit<Purpose, "purpose"> = {
  events: 0,
  succeeded: 0,
  input_tokens: 0,
  output_tokens: 0,
  latency_ms: 0,
  users: 0,
  daily: [],
};

export function findPurpose(llm: AdminLLMUsageOverview, purpose: string): Purpose {
  return llm.by_purpose?.find((row) => row.purpose === purpose) ?? { purpose, ...EMPTY };
}

/** One document reader: what it consumed in the range, and its daily tokens. */
export function DocumentUsagePanel({ usage }: { usage: Purpose }) {
  const info = PURPOSES[usage.purpose];
  const tokens = usage.input_tokens + usage.output_tokens;
  return (
    <Panel
      title={info?.label ?? humanize(usage.purpose)}
      description={info?.detail}
      meta={
        <span className="text-sm tabular-nums text-ink-muted">
          <span className="font-sans-semibold text-ink">{formatCompact(tokens)}</span> tokens
        </span>
      }
    >
      <div className="grid gap-5">
        <CounterList
          rows={[
            ["Documents read (model requests)", formatNumber(usage.events)],
            [
              "Success rate",
              usage.events ? formatRatio(usage.succeeded / usage.events) : "No requests",
            ],
            ["Input tokens", formatNumber(usage.input_tokens)],
            ["Output tokens", formatNumber(usage.output_tokens)],
            ["Users", formatNumber(usage.users)],
            [
              "Average time per request",
              usage.events ? formatElapsed(usage.latency_ms / usage.events) : "No requests",
            ],
          ]}
        />
        <TimeChart
          kind="stacked"
          emptyMessage="Nothing was read in this range."
          series={[
            { key: "input", label: "Input", color: "teal" },
            { key: "output", label: "Output", color: "amber" },
          ]}
          points={usage.daily.map((point) => ({
            bucket: point.bucket_start,
            label: formatDay(point.bucket_start),
            input: point.input_tokens,
            output: point.output_tokens,
          }))}
        />
      </div>
    </Panel>
  );
}

/** Every product feature that called a model, most tokens first. */
export function PurposeTable({ rows }: { rows: Purpose[] }) {
  const tokens = (row: Purpose) => row.input_tokens + row.output_tokens;
  const total = rows.reduce((sum, row) => sum + tokens(row), 0);
  const ranked = rows.filter((row) => row.events > 0).sort((a, b) => tokens(b) - tokens(a));
  return (
    <Panel flush title="Usage by feature" description="Which part of Inroad spent the tokens.">
      {ranked.length ? (
        <Table
          caption="Model usage by feature"
          head={
            <>
              <Th>Feature</Th>
              <Th align="right">Requests</Th>
              <Th align="right">Users</Th>
              <Th align="right">Input</Th>
              <Th align="right">Output</Th>
              <Th className="w-1/4">Share of tokens</Th>
            </>
          }
        >
          {ranked.map((row) => {
            const share = total ? tokens(row) / total : 0;
            return (
              <Tr key={row.purpose}>
                <Td>
                  <CellStack
                    title={<span className="font-sans-semibold">{purposeLabel(row.purpose)}</span>}
                    detail={row.purpose}
                  />
                </Td>
                <Td numeric>{formatNumber(row.events)}</Td>
                <Td numeric muted>
                  {formatNumber(row.users)}
                </Td>
                <Td numeric muted>
                  {formatCompact(row.input_tokens)}
                </Td>
                <Td numeric muted>
                  {formatCompact(row.output_tokens)}
                </Td>
                <Td>
                  <span className="flex items-center gap-3">
                    <Meter percent={share * 100} className="flex-1" />
                    <span className="w-10 text-right text-xs tabular-nums text-ink-muted">
                      {formatRatio(share)}
                    </span>
                  </span>
                </Td>
              </Tr>
            );
          })}
        </Table>
      ) : (
        <EmptyReadState resource="model usage" title="No model usage in this range" />
      )}
    </Panel>
  );
}
