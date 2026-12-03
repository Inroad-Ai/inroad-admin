import type { ReactNode } from "react";

import { EmptyReadState } from "@/components/composed/ReadState";
import { Panel } from "@/components/ui/Panel";
import { StatStrip } from "@/components/ui/Stat";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CellStack, Table, Td, Th, Tr } from "@/components/ui/Table";
import { Timestamp } from "@/components/ui/Timestamp";
import type { AdminLLMAssignmentPage } from "@/lib/admin-record-types";
import { formatCompact, formatElapsed, formatNumber, humanize } from "@/lib/format";

import { IdChip } from "./IdChip";

export function LLMPanels({
  page,
  assignmentPager,
  usagePager,
}: {
  page: AdminLLMAssignmentPage;
  assignmentPager: ReactNode;
  usagePager: ReactNode;
}) {
  const totals = page.usage_totals;
  return (
    <div className="grid gap-5">
      <StatStrip
        label="Model usage"
        items={[
          { label: "Requests", value: formatNumber(totals.events) },
          { label: "Input tokens", value: formatCompact(totals.input_tokens) },
          { label: "Output tokens", value: formatCompact(totals.output_tokens) },
          {
            label: "Total latency",
            value: formatElapsed(totals.latency_ms),
            hint: totals.events
              ? `${formatElapsed(totals.latency_ms / totals.events)} average`
              : undefined,
          },
        ]}
      />
      <Panel flush title="Model assignments" description="The model chosen for each workflow.">
        {page.items.length ? (
          <Table
            caption="Model assignments"
            head={
              <>
                <Th>Purpose</Th>
                <Th>Model</Th>
                <Th align="right">Created</Th>
                <Th align="right">Updated</Th>
                <Th align="right">Id</Th>
              </>
            }
          >
            {page.items.map((item) => (
              <Tr key={item.id}>
                <Td className="font-sans-semibold">{humanize(item.purpose)}</Td>
                <Td>
                  <CellStack title={item.model} detail={humanize(item.provider)} />
                </Td>
                <Td align="right" muted>
                  <Timestamp value={item.created_at} dateOnly />
                </Td>
                <Td align="right" muted>
                  <Timestamp value={item.updated_at} dateOnly />
                </Td>
                <Td align="right">
                  <IdChip value={item.id} />
                </Td>
              </Tr>
            ))}
          </Table>
        ) : (
          <EmptyReadState
            resource="model assignments"
            title="No model assignments"
            description="This customer uses the platform defaults."
          />
        )}
        {assignmentPager}
      </Panel>
      <Panel flush title="Recent requests" description="Newest first.">
        {page.recent_usage.length ? (
          <Table
            caption="Recent model requests"
            minWidth="min-w-[60rem]"
            head={
              <>
                <Th>Purpose</Th>
                <Th>Model</Th>
                <Th>Key</Th>
                <Th>Outcome</Th>
                <Th align="right">Input</Th>
                <Th align="right">Output</Th>
                <Th align="right">Latency</Th>
                <Th align="right">Time</Th>
                <Th align="right">Id</Th>
              </>
            }
          >
            {page.recent_usage.map((item) => (
              <Tr key={item.id}>
                <Td className="font-sans-semibold">{humanize(item.purpose)}</Td>
                <Td>
                  <CellStack title={item.model} detail={humanize(item.provider)} />
                </Td>
                <Td muted>{humanize(item.key_source)}</Td>
                <Td>
                  <StatusBadge status={item.outcome} />
                </Td>
                <Td numeric>{formatNumber(item.input_tokens)}</Td>
                <Td numeric>{formatNumber(item.output_tokens)}</Td>
                <Td numeric muted>
                  {formatElapsed(item.latency_ms)}
                </Td>
                <Td align="right" muted>
                  <Timestamp value={item.created_at} />
                </Td>
                <Td align="right">
                  <IdChip value={item.id} />
                </Td>
              </Tr>
            ))}
          </Table>
        ) : (
          <EmptyReadState resource="model requests" title="No model requests yet" />
        )}
        {usagePager}
      </Panel>
    </div>
  );
}
