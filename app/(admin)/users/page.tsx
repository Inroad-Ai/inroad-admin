import Link from "next/link";
import { redirect } from "next/navigation";

import { AccessDenied, EmptyReadState } from "@/components/composed/ReadState";
import { CursorPager } from "@/components/composed/CursorPager";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Timestamp } from "@/components/ui/Timestamp";
import { AdminApiError } from "@/lib/api/admin";
import { getUsers } from "@/lib/api/phase1";
import { getAdminSessionToken } from "@/lib/auth/session";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{
    cursor?: string;
    q?: string;
    status?: "active" | "unverified" | "disabled";
    created_from?: string;
    created_to?: string;
  }>;
}) {
  const search = await searchParams;
  const token = await getAdminSessionToken();
  if (!token) return null;
  try {
    const page = await getUsers(token, search);
    return (
      <section>
        <p className="font-mono text-sm uppercase tracking-utility text-signal-amber">Users</p>
        <h1 className="mt-2 text-3xl font-semibold">User accounts</h1>
        <form className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_12rem_11rem_11rem_auto]">
          <Input name="q" defaultValue={search.q} placeholder="Email begins with…" />
          <Select name="status" defaultValue={search.status || ""}>
            <option value="">All account states</option>
            <option value="active">Active</option>
            <option value="unverified">Unverified</option>
            <option value="disabled" disabled>
              Disabled (available in Phase 4)
            </option>
          </Select>
          <Input
            name="created_from"
            type="date"
            defaultValue={search.created_from}
            aria-label="Created after"
          />
          <Input
            name="created_to"
            type="date"
            defaultValue={search.created_to}
            aria-label="Created before"
          />
          <Button className="py-2 text-sm" type="submit">
            Apply
          </Button>
        </form>
        {page.items.length === 0 ? (
          <EmptyReadState resource="users" />
        ) : (
          <div className="mt-6 grid gap-3">
            {page.items.map((user) => (
              <Card key={user.id} className="p-4">
                <Link href={`/users/${user.id}`} className="font-medium underline">
                  {user.email.masked}
                </Link>
                <p className="mt-1 text-sm text-ink-muted">
                  {user.status} · <Timestamp value={user.created_at} />
                </p>
              </Card>
            ))}
          </div>
        )}
        <CursorPager pathname="/users" search={search} nextCursor={page.next_cursor} />
      </section>
    );
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 401) redirect("/login");
    if (error instanceof AdminApiError && error.status === 403) return <AccessDenied />;
    throw error;
  }
}
