import type { ReactNode } from "react";

import { StructuredValue } from "@/components/composed/StructuredValue";
import { CopyButton } from "@/components/composed/run-detail/CopyButton";
import { Detail, DetailList } from "@/components/ui/DetailList";
import { ChevronDownIcon } from "@/components/ui/Icons";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Timestamp } from "@/components/ui/Timestamp";
import type { AdminAuditEvent } from "@/lib/admin-record-types";
import { auditCopy } from "@/lib/audit-actions";
import { humanize, shortId } from "@/lib/format";

const ROW = "grid items-center gap-x-4 gap-y-1 px-5 sm:grid-cols-12 [&>*]:min-w-0";

/** One line per event, details on demand. Used by the audit log and by a
 * customer's own history. */
export function AuditList({ events }: { events: AdminAuditEvent[] }) {
  return (
    <div>
      <div className={`${ROW} hidden border-y border-line bg-surface-raised py-2.5 sm:grid`}>
        <HeadCell className="col-span-4">Action</HeadCell>
        <HeadCell className="col-span-3">Administrator</HeadCell>
        <HeadCell className="col-span-2">Affected</HeadCell>
        <HeadCell className="col-span-1">Outcome</HeadCell>
        <HeadCell className="col-span-2 text-right">Time</HeadCell>
      </div>
      <ul className="divide-y divide-line">
        {events.map((event) => (
          <li key={event.id}>
            <AuditRow event={event} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function HeadCell({ className, children }: { className: string; children: ReactNode }) {
  return <span className={`utility-label text-2xs text-ink-faint ${className}`}>{children}</span>;
}

function AuditRow({ event }: { event: AdminAuditEvent }) {
  const copy = auditCopy(event.action);
  const actor = event.admin_email ?? (event.admin_user_id ? "Unavailable" : "System");
  const target = targetLabel(event);
  const details = Object.entries(event.details).filter(([, value]) => value !== null);
  return (
    <details className="group">
      <summary
        className={`${ROW} cursor-pointer list-none py-3 text-sm transition-colors duration-fast hover:bg-ink/5 [&::-webkit-details-marker]:hidden`}
      >
        <span className="flex items-center gap-2.5 sm:col-span-4">
          <span className="shrink-0 text-ink-faint transition-transform duration-fast group-open:rotate-180">
            <ChevronDownIcon open={false} />
          </span>
          <span className="min-w-0">
            <span className="block truncate font-sans-semibold text-ink">{copy.title}</span>
            <span className="block truncate text-xs text-ink-faint">
              {event.reason ? humanize(event.reason) : event.action}
            </span>
          </span>
        </span>
        <span className="truncate pl-6 text-ink-muted sm:col-span-3 sm:pl-0" title={actor}>
          {actor}
        </span>
        <span className="truncate pl-6 text-ink-muted sm:col-span-2 sm:pl-0" title={target}>
          {target}
        </span>
        <span className="pl-6 sm:col-span-1 sm:pl-0">
          <StatusBadge status={event.outcome} />
        </span>
        <span className="truncate pl-6 text-xs text-ink-muted sm:col-span-2 sm:pl-0 sm:text-right">
          <Timestamp value={event.created_at} />
        </span>
      </summary>
      <div className="border-t border-line bg-surface-raised px-5 py-5 sm:pl-12">
        <p className="mb-4 text-sm text-ink-muted">{copy.description}</p>
        <DetailList columns={3}>
          <Detail label="Reason">{event.reason ? humanize(event.reason) : "Not recorded"}</Detail>
          <Detail label="Note">{event.note || "None"}</Detail>
          <Detail label="Action code">
            <code className="font-mono text-xs">{event.action}</code>
          </Detail>
          {details.map(([key, value]) => (
            <Detail key={key} label={humanize(key)}>
              <StructuredValue value={value} />
            </Detail>
          ))}
          <Detail label="Target type">
            {event.target_type ? humanize(event.target_type) : "None"}
          </Detail>
          <Detail label="Target id">
            <Reference value={event.target_id} />
          </Detail>
          <Detail label="Request id">
            <Reference value={event.request_id} />
          </Detail>
          <Detail label="Event id">
            <Reference value={event.id} />
          </Detail>
        </DetailList>
      </div>
    </details>
  );
}

function Reference({ value }: { value: string | null }) {
  if (!value) return <>None</>;
  return (
    <span className="flex flex-wrap items-center gap-2">
      <code className="break-all font-mono text-xs">{value}</code>
      <CopyButton value={value} label="Copy" look="chip" />
    </span>
  );
}

function targetLabel(event: AdminAuditEvent) {
  if (event.target_user_email) return event.target_user_email;
  if (!event.target_type && !event.target_id) return "None";
  if (event.target_type === "user" && event.target_user_id) return "Deleted account";
  const type = humanize(event.target_type || "record");
  if (!event.target_id) return type;
  return `${type} ${event.target_id.length > 24 ? shortId(event.target_id) : event.target_id}`;
}
