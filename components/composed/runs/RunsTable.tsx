import { StatusBadge } from "@/components/ui/StatusBadge";
import { CellLink, CellStack, Dash, RowLink, Table, Td, Th, Tr } from "@/components/ui/Table";
import { Timestamp } from "@/components/ui/Timestamp";
import type { AdminRun } from "@/lib/admin-record-types";
import { elapsedBetween, humanize, shortId } from "@/lib/format";

/** Runs look the same on Runs, Failures and a user's record. `showErrors`
 * swaps timing for the recorded error, which is what Failures is for. */
export function RunsTable({
  runs,
  caption,
  showUser = true,
  showErrors = false,
}: {
  runs: AdminRun[];
  caption: string;
  showUser?: boolean;
  showErrors?: boolean;
}) {
  return (
    <Table
      caption={caption}
      minWidth="min-w-[52rem]"
      head={
        <>
          <Th>Run</Th>
          <Th>Status</Th>
          {showErrors ? <Th className="w-2/5">Error</Th> : <Th align="right">Duration</Th>}
          {showErrors ? null : <Th>Error code</Th>}
          {showUser ? <Th>User</Th> : null}
          <Th align="right">Created</Th>
        </>
      }
    >
      {runs.map((run) => (
        <Tr key={`${run.source}-${run.id}`} interactive>
          <Td>
            <CellStack
              title={
                <RowLink href={`/runs/${run.id}`}>
                  {run.company_domain ?? humanize(run.kind)}
                </RowLink>
              }
              detail={`${humanize(run.kind)} · ${shortId(run.id)}`}
            />
          </Td>
          <Td>
            <span className="flex flex-wrap gap-1.5">
              <StatusBadge status={run.status} />
              {run.partial && run.status !== "partial" ? <StatusBadge status="partial" /> : null}
            </span>
          </Td>
          {showErrors ? (
            <Td muted>
              <span className="line-clamp-2 break-words">
                {run.error || (run.partial ? "Finished with some data missing." : "No error text.")}
              </span>
              {run.error_code ? (
                <span className="mt-0.5 block font-mono text-xs text-error">{run.error_code}</span>
              ) : null}
            </Td>
          ) : (
            <>
              <Td numeric muted>
                {elapsedBetween(run.started_at, run.finished_at) ?? <Dash />}
              </Td>
              <Td error={Boolean(run.error_code)} className="font-mono text-xs">
                {run.error_code || <Dash />}
              </Td>
            </>
          )}
          {showUser ? (
            <Td>
              <CellLink href={`/users/${run.user_id}`}>{shortId(run.user_id)}</CellLink>
            </Td>
          ) : null}
          <Td align="right" muted>
            <Timestamp value={run.created_at} />
          </Td>
        </Tr>
      ))}
    </Table>
  );
}
