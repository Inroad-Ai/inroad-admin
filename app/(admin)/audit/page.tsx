import { redirect } from "next/navigation";

import { AuditList } from "@/components/composed/audit/AuditList";
import { CursorPager } from "@/components/composed/CursorPager";
import { FilterBar } from "@/components/composed/FilterBar";
import { AccessDenied, EmptyReadState, InvalidFilter } from "@/components/composed/ReadState";
import { Badge } from "@/components/ui/Badge";
import { Field } from "@/components/ui/Field";
import { MailIcon } from "@/components/ui/Icons";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Select } from "@/components/ui/Select";
import { AdminApiError } from "@/lib/api/admin";
import { getAudit } from "@/lib/api/audit";
import { AUDIT_ACTIONS } from "@/lib/audit-actions";
import { getAdminSessionToken } from "@/lib/auth/session";

type AuditSearch = { cursor?: string; email?: string; action?: string };

export default async function AuditPage({ searchParams }: { searchParams: Promise<AuditSearch> }) {
  const search = await searchParams;
  const token = await getAdminSessionToken();
  if (!token) redirect("/login");
  try {
    const page = await getAudit(token, search);
    const filtered = Boolean(search.email?.trim() || search.action);
    return (
      <>
        <PageHeader
          title="Audit log"
          description="Who did what, to which record, and why. Events are permanent and cannot be edited."
        />
        <Panel
          flush
          title="Events"
          description="Newest first. Select one for its full context."
          meta={<Badge>Append-only</Badge>}
        >
          <FilterBar
            pathname="/audit"
            search={search}
            labels={{ email: "Email", action: "Action" }}
          >
            <Field label="Customer or administrator email" className="min-w-56 flex-1">
              <Input
                dense
                type="email"
                name="email"
                icon={<MailIcon />}
                defaultValue={search.email}
                placeholder="Complete email address"
                autoComplete="off"
              />
            </Field>
            <Field label="Action" className="w-full sm:w-72">
              <Select dense name="action" defaultValue={search.action || ""}>
                <option value="">All actions</option>
                {Object.entries(AUDIT_ACTIONS).map(([value, { title }]) => (
                  <option key={value} value={value}>
                    {title}
                  </option>
                ))}
              </Select>
            </Field>
          </FilterBar>
          {page.items.length === 0 ? (
            <EmptyReadState
              resource="audit events"
              title={filtered ? "No events match these filters" : "No events yet"}
              description={
                filtered
                  ? "Check the complete email address, or choose another action."
                  : "Events appear here as administrators use the console."
              }
              resetHref={filtered ? "/audit" : undefined}
            />
          ) : (
            <AuditList events={page.items} />
          )}
          <CursorPager
            pathname="/audit"
            search={search}
            nextCursor={page.next_cursor}
            count={page.items.length}
          />
        </Panel>
      </>
    );
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 401) redirect("/login");
    if (error instanceof AdminApiError && error.status === 403) return <AccessDenied />;
    if (error instanceof AdminApiError && error.status === 422) {
      return <InvalidFilter resetHref="/audit" />;
    }
    throw error;
  }
}
