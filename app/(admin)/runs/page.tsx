import Link from "next/link";
import { redirect } from "next/navigation";

import { AccessDenied, EmptyReadState } from "@/components/composed/ReadState";
import { CursorPager } from "@/components/composed/CursorPager";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Timestamp } from "@/components/ui/Timestamp";
import { AdminApiError } from "@/lib/api/admin";
import { getRuns } from "@/lib/api/phase1";
import { getAdminSessionToken } from "@/lib/auth/session";

export default async function RunsPage({
  searchParams,
}: {
  searchParams: Promise<{
    cursor?: string;
    kind?: string;
    status?: string;
    user_id?: string;
    from?: string;
    to?: string;
  }>;
}) {
  const search = await searchParams;
  const token = await getAdminSessionToken();
  if (!token) return null;
  try {
    const page = await getRuns(token, search);
    return (
      <section>
        <p className="font-mono text-sm uppercase tracking-utility text-signal-amber">Runs</p>
        <h1 className="mt-2 text-3xl font-semibold">Pipeline and research runs</h1>
        <form className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Select name="kind" defaultValue={search.kind || ""}>
            <option value="">All kinds</option>
            <option value="research">Research</option>
            <option value="company_match">Company match</option>
          </Select>
          <Select name="status" defaultValue={search.status || ""}>
            <option value="">All states</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
            <option value="partial">Partial</option>
          </Select>
          <Input name="user_id" defaultValue={search.user_id} placeholder="User ID" />
          <Input name="from" type="date" defaultValue={search.from} aria-label="From date" />
          <Input name="to" type="date" defaultValue={search.to} aria-label="To date" />
          <Button className="py-2 text-sm" type="submit">
            Apply filters
          </Button>
        </form>
        {page.items.length === 0 ? (
          <EmptyReadState resource="runs" />
        ) : (
          <div className="mt-6 grid gap-3 text-sm">
            {page.items.map((run) => (
              <Link
                key={run.id}
                className="rounded-card border border-line bg-surface p-4 hover:bg-surface-raised"
                href={`/runs/${run.id}`}
              >
                <span className="font-medium">
                  {run.kind} · {run.status}
                </span>
                <span className="ml-2 text-ink-muted">
                  <Timestamp value={run.created_at} />
                </span>
              </Link>
            ))}
          </div>
        )}
        <CursorPager pathname="/runs" search={search} nextCursor={page.next_cursor} />
      </section>
    );
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 401) redirect("/login");
    if (error instanceof AdminApiError && error.status === 403) return <AccessDenied />;
    throw error;
  }
}
