import { Panel } from "@/components/ui/Panel";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { formatNumber, formatRatio, humanize } from "@/lib/format";
import type { AdminSourcingStats } from "@/lib/types/operations";

/** One row per run kind and outcome: exact counts, and the share of its kind. */
export function RunOutcomes({ runs }: { runs: AdminSourcingStats["runs"] }) {
  const rows = Object.entries(runs).flatMap(([kind, outcomes]) => {
    const total = Object.values(outcomes).reduce((sum, count) => sum + count, 0);
    return Object.entries(outcomes)
      .sort(([, a], [, b]) => b - a)
      .map(([status, count], index) => ({ kind, status, count, total, first: index === 0 }));
  });
  return (
    <Panel flush title="Run outcomes" description="Sourcing runs in this range, by kind.">
      {rows.length ? (
        <Table
          caption="Sourcing run outcomes"
          minWidth="min-w-[28rem]"
          head={
            <>
              <Th>Kind</Th>
              <Th>Outcome</Th>
              <Th align="right">Runs</Th>
              <Th align="right">Share of kind</Th>
            </>
          }
        >
          {rows.map((row) => (
            <Tr key={`${row.kind}-${row.status}`}>
              <Td className={row.first ? "font-sans-semibold" : "text-transparent"}>
                {humanize(row.kind)}
              </Td>
              <Td>
                <StatusBadge status={row.status} />
              </Td>
              <Td numeric>{formatNumber(row.count)}</Td>
              <Td numeric muted>
                {formatRatio(row.total ? row.count / row.total : 0)}
              </Td>
            </Tr>
          ))}
        </Table>
      ) : (
        <p className="px-5 pb-5 text-sm text-ink-muted">No sourcing runs in this range.</p>
      )}
    </Panel>
  );
}
