import { redirect } from "next/navigation";

import { CursorPager } from "@/components/composed/CursorPager";
import { FilterBar } from "@/components/composed/FilterBar";
import { AccessDenied, EmptyReadState, InvalidFilter } from "@/components/composed/ReadState";
import { RunsTable } from "@/components/composed/runs/RunsTable";
import { Field } from "@/components/ui/Field";
import { MailIcon } from "@/components/ui/Icons";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { SegmentedLinks } from "@/components/ui/SegmentedLinks";
import { Select } from "@/components/ui/Select";
import { AdminApiError } from "@/lib/api/admin";
import { getRuns } from "@/lib/api/runs";
import { getAdminSessionToken } from "@/lib/auth/session";
import { hrefWith } from "@/lib/hrefs";

type RunSearch = {
  cursor?: string;
  kind?: string;
  status?: string;
  user_email?: string;
  from?: string;
  to?: string;
};

const STATUSES: [value: string | undefined, label: string][] = [
  [undefined, "All"],
  ["completed", "Completed"],
  ["partial", "Partial"],
  ["failed", "Failed"],
];

export default async function RunsPage({ searchParams }: { searchParams: Promise<RunSearch> }) {
  const search = await searchParams;
  const token = await getAdminSessionToken();
  if (!token) redirect("/login");
  try {
    const page = await getRuns(token, search);
    const filtered = Boolean(
      search.kind || search.status || search.user_email?.trim() || search.from || search.to,
    );
    return (
      <>
        <PageHeader
          title="Runs"
          description="Every pipeline and research run. Open one to see each step, its timing and what went wrong."
        />
        <Panel
          flush
          title="Run history"
          description="Newest first."
          meta={
            <SegmentedLinks
              label="Run status"
              items={STATUSES.map(([value, label]) => ({
                href: hrefWith("/runs", search, { status: value }),
                label,
                active: (search.status || undefined) === value,
              }))}
            />
          }
        >
          <FilterBar
            pathname="/runs"
            search={search}
            keep={["status"]}
            labels={{ user_email: "Customer", kind: "Kind", from: "From", to: "To" }}
          >
            <Field label="Customer email" className="min-w-56 flex-1">
              <Input
                dense
                name="user_email"
                type="email"
                icon={<MailIcon />}
                autoComplete="off"
                defaultValue={search.user_email}
                placeholder="Complete email address"
              />
            </Field>
            <Field label="Kind" className="w-44">
              <Select dense name="kind" defaultValue={search.kind || ""}>
                <option value="">All kinds</option>
                <option value="research">Research</option>
                <option value="company_match">Company match</option>
              </Select>
            </Field>
            <Field label="From (UTC)" className="w-44">
              <Input dense name="from" type="date" defaultValue={search.from} />
            </Field>
            <Field label="To (UTC)" className="w-44">
              <Input dense name="to" type="date" defaultValue={search.to} />
            </Field>
          </FilterBar>
          {page.items.length === 0 ? (
            <EmptyReadState
              resource="runs"
              title={filtered ? "No runs match these filters" : "No runs yet"}
              description={
                filtered
                  ? "Try another customer email, status or kind, or a wider date range."
                  : "Runs appear here as soon as background work starts."
              }
              resetHref={filtered ? "/runs" : undefined}
            />
          ) : (
            <RunsTable runs={page.items} caption="Pipeline and research runs" />
          )}
          <CursorPager
            pathname="/runs"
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
      return <InvalidFilter resetHref="/runs" />;
    }
    throw error;
  }
}
