import { EmptyReadState } from "@/components/composed/ReadState";
import { Badge } from "@/components/ui/Badge";
import { Meter } from "@/components/ui/Meter";
import { Panel } from "@/components/ui/Panel";
import { CellStack, Table, Td, Th, Tr } from "@/components/ui/Table";
import { formatCompact, formatNumber, formatRatio, humanize } from "@/lib/format";
import type { AdminLLMUsageOverview } from "@/lib/types/operations";

/** Ranked by tokens. The share bar replaces a separate tokens-by-model chart. */
export function ModelTable({ rows }: { rows: AdminLLMUsageOverview["by_provider"] }) {
  const tokens = (row: (typeof rows)[number]) => row.input_tokens + row.output_tokens;
  const total = rows.reduce((sum, row) => sum + tokens(row), 0);
  const ranked = [...rows].sort((a, b) => tokens(b) - tokens(a));
  return (
    <Panel flush title="Usage by model" description="Most tokens first.">
      {ranked.length ? (
        <Table
          caption="Model usage"
          head={
            <>
              <Th>Model</Th>
              <Th>Key</Th>
              <Th align="right">Requests</Th>
              <Th align="right">Input</Th>
              <Th align="right">Output</Th>
              <Th className="w-1/4">Share of tokens</Th>
            </>
          }
        >
          {ranked.map((row) => {
            const share = total ? tokens(row) / total : 0;
            return (
              <Tr key={`${row.provider}:${row.model}:${row.key_source}`}>
                <Td>
                  <CellStack
                    title={<span className="font-sans-semibold">{row.model}</span>}
                    detail={humanize(row.provider)}
                  />
                </Td>
                <Td>
                  <Badge tone={row.key_source === "user" ? "teal" : "neutral"}>
                    {humanize(row.key_source)}
                  </Badge>
                </Td>
                <Td numeric>{formatNumber(row.events)}</Td>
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
