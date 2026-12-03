import { redirect } from "next/navigation";

import { AutoRefresh } from "@/components/composed/AutoRefresh";
import { CursorPager } from "@/components/composed/CursorPager";
import { AccessDenied, EmptyReadState } from "@/components/composed/ReadState";
import { RunsTable } from "@/components/composed/runs/RunsTable";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { AdminApiError } from "@/lib/api/admin";
import { getFailures } from "@/lib/api/runs";
import { getAdminSessionToken } from "@/lib/auth/session";

export default async function FailuresPage({
  searchParams,
}: {
  searchParams: Promise<{ cursor?: string }>;
}) {
  const search = await searchParams;
  const token = await getAdminSessionToken();
  if (!token) redirect("/login");
  try {
    const page = await getFailures(token, search.cursor);
    return (
      <>
        <AutoRefresh />
        <PageHeader
          title="Failures"
          description="Runs that failed, or finished with data missing. Open one for the cause and the fix."
        />
        <Panel
          flush
          title="Needs attention"
          description="Newest first."
          meta={<Badge>Refreshes every 30 seconds</Badge>}
        >
          {page.items.length === 0 ? (
            <EmptyReadState
              resource="failures"
              title="Nothing is failing"
              description="Failed and partial runs appear here as they happen."
            />
          ) : (
            <RunsTable runs={page.items} caption="Failed and partial runs" showErrors />
          )}
          <CursorPager
            pathname="/failures"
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
    throw error;
  }
}
