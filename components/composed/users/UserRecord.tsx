import type { ReactNode } from "react";

import { AuditList } from "@/components/composed/audit/AuditList";
import { EmptyReadState, PanelUnavailable } from "@/components/composed/ReadState";
import { RunsTable } from "@/components/composed/runs/RunsTable";
import { Panel } from "@/components/ui/Panel";
import type {
  AdminAuditEvent,
  AdminCompany,
  AdminConnection,
  AdminFeed,
  AdminLLMAssignmentPage,
  AdminNotification,
  AdminOutreach,
  AdminPerson,
  AdminProfile,
  AdminRun,
} from "@/lib/admin-record-types";

import { LLMPanels } from "./LLMPanels";
import { ProfilePanel } from "./ProfilePanel";
import {
  CompaniesTable,
  ConnectionsTable,
  FeedTable,
  NotificationsTable,
  OutreachTable,
  PeopleTable,
} from "./RecordTables";

/** One tab's data. The discriminant is the tab, so a panel can never be
 * handed another tab's rows. */
export type UserRecordContent =
  | { tab: "profile"; profile: AdminProfile }
  | { tab: "companies"; items: AdminCompany[] }
  | { tab: "people"; items: AdminPerson[] }
  | { tab: "outreach"; items: AdminOutreach[] }
  | { tab: "runs"; items: AdminRun[] }
  | { tab: "connections"; items: AdminConnection[] }
  | { tab: "llm"; page: AdminLLMAssignmentPage }
  | { tab: "notifications"; items: AdminNotification[] }
  | { tab: "audit"; items: AdminAuditEvent[] }
  | { tab: "feed"; feed: AdminFeed | null };

export type UserTab = UserRecordContent["tab"];

const LIST_COPY: Record<
  Exclude<UserTab, "profile" | "llm">,
  { title: string; description: string; empty: string }
> = {
  companies: {
    title: "Saved companies",
    description: "Where each company is in the customer's search.",
    empty: "No companies saved yet",
  },
  people: {
    title: "People",
    description: "Contacts found at saved companies.",
    empty: "No people yet",
  },
  outreach: {
    title: "Outreach",
    description: "Drafts and sent messages, with the full message text.",
    empty: "No outreach yet",
  },
  runs: {
    title: "Runs",
    description: "Pipeline and research work for this customer.",
    empty: "No runs yet",
  },
  connections: {
    title: "Connections",
    description: "Linked providers. Keys are never shown.",
    empty: "No connections",
  },
  notifications: {
    title: "Notifications",
    description: "Alerts sent, and what the customer did with them.",
    empty: "No notifications yet",
  },
  audit: {
    title: "Audit history",
    description: "Administrator actions on this account.",
    empty: "No administrator has acted on this account",
  },
  feed: {
    title: "Opportunity feed",
    description: "Matches from the intelligence service.",
    empty: "No matches yet",
  },
};

function listBody(content: Exclude<UserRecordContent, { tab: "profile" | "llm" }>): ReactNode {
  switch (content.tab) {
    case "companies":
      return <CompaniesTable items={content.items} />;
    case "people":
      return <PeopleTable items={content.items} />;
    case "outreach":
      return <OutreachTable items={content.items} />;
    case "runs":
      return <RunsTable runs={content.items} caption="Customer runs" showUser={false} />;
    case "connections":
      return <ConnectionsTable items={content.items} />;
    case "notifications":
      return <NotificationsTable items={content.items} />;
    case "audit":
      return <AuditList events={content.items} />;
    case "feed":
      return content.feed ? (
        <FeedTable feed={content.feed} />
      ) : (
        <div className="px-5 pb-5">
          <PanelUnavailable service="Intelligence" />
        </div>
      );
  }
}

export function UserRecord({
  content,
  pager,
  usagePager,
}: {
  content: UserRecordContent;
  pager: ReactNode;
  usagePager: ReactNode;
}) {
  if (content.tab === "profile") return <ProfilePanel profile={content.profile} />;
  if (content.tab === "llm") {
    return <LLMPanels page={content.page} assignmentPager={pager} usagePager={usagePager} />;
  }
  const copy = LIST_COPY[content.tab];
  const empty =
    content.tab === "feed" ? content.feed?.items.length === 0 : content.items.length === 0;
  return (
    <Panel flush title={copy.title} description={copy.description}>
      {empty ? (
        <EmptyReadState
          resource={copy.title.toLowerCase()}
          title={copy.empty}
          description="It will appear here when there is something to show."
        />
      ) : (
        listBody(content)
      )}
      {pager}
    </Panel>
  );
}
