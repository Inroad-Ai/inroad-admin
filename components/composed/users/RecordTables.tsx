import { StatusBadge } from "@/components/ui/StatusBadge";
import { CellStack, Dash, RowLink, Table, Td, Th, Tr } from "@/components/ui/Table";
import { Timestamp } from "@/components/ui/Timestamp";
import type {
  AdminCompany,
  AdminConnection,
  AdminFeed,
  AdminNotification,
  AdminOutreach,
  AdminPerson,
} from "@/lib/admin-record-types";
import { formatNumber, humanize } from "@/lib/format";

import { Chips } from "./Chips";
import { IdChip } from "./IdChip";

function When({ value }: { value: string | null }) {
  return value ? <Timestamp value={value} /> : <Dash />;
}

export function CompaniesTable({ items }: { items: AdminCompany[] }) {
  return (
    <Table
      caption="Saved companies"
      head={
        <>
          <Th>Company</Th>
          <Th>Stage</Th>
          <Th>Research</Th>
          <Th>Hiring</Th>
          <Th align="right">Open roles</Th>
          <Th align="right">Saved</Th>
          <Th align="right">Id</Th>
        </>
      }
    >
      {items.map((company) => (
        <Tr key={company.id} interactive>
          <Td>
            <RowLink href={`/companies/${encodeURIComponent(company.domain)}`}>
              {company.domain}
            </RowLink>
          </Td>
          <Td muted>{humanize(company.stage)}</Td>
          <Td>
            <StatusBadge status={company.research_status} />
          </Td>
          <Td muted>{company.is_hiring === null ? "Unknown" : company.is_hiring ? "Yes" : "No"}</Td>
          <Td numeric>
            {company.open_roles === null ? <Dash /> : formatNumber(company.open_roles)}
          </Td>
          <Td align="right" muted>
            <Timestamp value={company.created_at} dateOnly />
          </Td>
          <Td align="right">
            <IdChip value={company.id} />
          </Td>
        </Tr>
      ))}
    </Table>
  );
}

export function PeopleTable({ items }: { items: AdminPerson[] }) {
  return (
    <Table
      caption="People"
      head={
        <>
          <Th>Person</Th>
          <Th>Role</Th>
          <Th>Stage</Th>
          <Th align="right">Added</Th>
          <Th>Company id</Th>
          <Th align="right">Id</Th>
        </>
      }
    >
      {items.map((person) => (
        <Tr key={person.id}>
          <Td>
            <CellStack
              title={<span className="font-sans-semibold">{person.name}</span>}
              detail={person.title || "No title"}
            />
          </Td>
          <Td muted>{humanize(person.role_category)}</Td>
          <Td>
            <StatusBadge status={person.stage} />
          </Td>
          <Td align="right" muted>
            <Timestamp value={person.created_at} dateOnly />
          </Td>
          <Td>
            <IdChip value={person.company_id} />
          </Td>
          <Td align="right">
            <IdChip value={person.id} />
          </Td>
        </Tr>
      ))}
    </Table>
  );
}

export function OutreachTable({ items }: { items: AdminOutreach[] }) {
  return (
    <Table
      caption="Outreach"
      head={
        <>
          <Th>Subject</Th>
          <Th>Channel</Th>
          <Th>Status</Th>
          <Th align="right">Created</Th>
          <Th align="right">Sent</Th>
          <Th>Person id</Th>
          <Th align="right">Id</Th>
        </>
      }
    >
      {items.map((draft) => (
        <Tr key={draft.id}>
          <Td>
            <CellStack
              title={<span className="font-sans-semibold">{draft.subject || "No subject"}</span>}
              detail={`Step ${draft.sequence_index + 1}`}
            />
            <details className="group mt-2 max-w-md">
              <summary className="cursor-pointer text-xs font-sans-semibold text-signal-teal hover:text-signal-teal-hover">
                <span className="group-open:hidden">Show message</span>
                <span className="hidden group-open:inline">Hide message</span>
              </summary>
              <p className="mt-2 whitespace-pre-line rounded-md border border-line bg-surface-raised p-3 text-sm leading-relaxed text-ink">
                {draft.body}
              </p>
            </details>
          </Td>
          <Td muted>{humanize(draft.channel)}</Td>
          <Td>
            <StatusBadge status={draft.sent_at ? "sent" : "draft"} />
          </Td>
          <Td align="right" muted>
            <Timestamp value={draft.created_at} dateOnly />
          </Td>
          <Td align="right" muted>
            <When value={draft.sent_at} />
          </Td>
          <Td>
            <IdChip value={draft.person_id} />
          </Td>
          <Td align="right">
            <IdChip value={draft.id} />
          </Td>
        </Tr>
      ))}
    </Table>
  );
}

export function ConnectionsTable({ items }: { items: AdminConnection[] }) {
  return (
    <Table
      caption="Connections"
      head={
        <>
          <Th>Provider</Th>
          <Th>Status</Th>
          <Th>Credential</Th>
          <Th align="right">Connected</Th>
          <Th align="right">Last validated</Th>
          <Th align="right">Id</Th>
        </>
      }
    >
      {items.map((connection) => (
        <Tr key={connection.id}>
          <Td className="font-sans-semibold">{humanize(connection.provider)}</Td>
          <Td>
            <StatusBadge status={connection.status} />
          </Td>
          <Td muted>{connection.key_on_file ? "On file, encrypted" : "None"}</Td>
          <Td align="right" muted>
            <Timestamp value={connection.created_at} dateOnly />
          </Td>
          <Td align="right" muted>
            {connection.last_validated_at ? (
              <Timestamp value={connection.last_validated_at} />
            ) : (
              "Never"
            )}
          </Td>
          <Td align="right">
            <IdChip value={connection.id} />
          </Td>
        </Tr>
      ))}
    </Table>
  );
}

function notificationState(item: AdminNotification) {
  if (item.dismissed_at) return "dismissed";
  if (item.opened_at) return "opened";
  return item.seen_at ? "seen" : "unread";
}

export function NotificationsTable({ items }: { items: AdminNotification[] }) {
  return (
    <Table
      caption="Notifications"
      minWidth="min-w-[64rem]"
      head={
        <>
          <Th>Notification</Th>
          <Th>Signal</Th>
          <Th>State</Th>
          <Th align="right">Created</Th>
          <Th align="right">Seen</Th>
          <Th align="right">Opened</Th>
          <Th align="right">Researched</Th>
          <Th align="right">Dismissed</Th>
          <Th align="right">Id</Th>
        </>
      }
    >
      {items.map((item) => (
        <Tr key={item.id}>
          <Td>
            <CellStack
              title={<span className="font-sans-semibold">{item.title}</span>}
              detail={`${item.domain} · ${humanize(item.kind)}`}
            />
          </Td>
          <Td muted>{humanize(item.signal_type)}</Td>
          <Td>
            <StatusBadge status={notificationState(item)} />
          </Td>
          {[
            item.created_at,
            item.seen_at,
            item.opened_at,
            item.researched_at,
            item.dismissed_at,
          ].map((value, index) => (
            <Td key={index} align="right" muted>
              {value ? <Timestamp value={value} dateOnly /> : <Dash />}
            </Td>
          ))}
          <Td align="right">
            <IdChip value={item.id} />
          </Td>
        </Tr>
      ))}
    </Table>
  );
}

export function FeedTable({ feed }: { feed: AdminFeed }) {
  return (
    <Table
      caption="Opportunity feed matches"
      head={
        <>
          <Th>Company</Th>
          <Th align="right">Score</Th>
          <Th className="w-1/2">Reasons</Th>
          <Th align="right">Matched</Th>
          <Th align="right">Id</Th>
        </>
      }
    >
      {feed.items.map((match) => (
        <Tr key={match.match_id} interactive>
          <Td>
            <RowLink href={`/companies/${encodeURIComponent(match.domain)}`}>
              {match.domain}
            </RowLink>
          </Td>
          <Td numeric>{match.score.toFixed(2)}</Td>
          <Td>
            <Chips values={match.reasons} />
          </Td>
          <Td align="right" muted>
            <Timestamp value={match.created_at} dateOnly />
          </Td>
          <Td align="right">
            <IdChip value={match.match_id} />
          </Td>
        </Tr>
      ))}
    </Table>
  );
}
