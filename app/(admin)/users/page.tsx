import { redirect } from "next/navigation";

import { CursorPager } from "@/components/composed/CursorPager";
import { FilterBar } from "@/components/composed/FilterBar";
import { AccessDenied, EmptyReadState, InvalidFilter } from "@/components/composed/ReadState";
import { Avatar } from "@/components/ui/Avatar";
import { Field } from "@/components/ui/Field";
import { SearchIcon } from "@/components/ui/Icons";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { SegmentedLinks } from "@/components/ui/SegmentedLinks";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { RowLink, Table, Td, Th, Tr } from "@/components/ui/Table";
import { Timestamp } from "@/components/ui/Timestamp";
import { AdminApiError } from "@/lib/api/admin";
import { getUsers } from "@/lib/api/users";
import { getAdminSessionToken } from "@/lib/auth/session";
import { shortId } from "@/lib/format";
import { hrefWith } from "@/lib/hrefs";

type UserStatus = "active" | "unverified" | "disabled";
type UserSearch = {
  cursor?: string;
  q?: string;
  status?: UserStatus;
  created_from?: string;
  created_to?: string;
};

const STATUSES: [value: UserStatus | undefined, label: string][] = [
  [undefined, "All"],
  ["active", "Active"],
  ["unverified", "Unverified"],
  ["disabled", "Disabled"],
];

export default async function UsersPage({ searchParams }: { searchParams: Promise<UserSearch> }) {
  const search = await searchParams;
  const token = await getAdminSessionToken();
  if (!token) redirect("/login");
  try {
    const page = await getUsers(token, search);
    const filtered = Boolean(
      search.q?.trim() || search.status || search.created_from || search.created_to,
    );
    return (
      <>
        <PageHeader
          title="Users"
          description="Find an account and open its support record. Every record you open is written to the audit log."
        />
        <Panel
          flush
          title="Accounts"
          description="Newest first."
          meta={
            <SegmentedLinks
              label="Account status"
              items={STATUSES.map(([value, label]) => ({
                href: hrefWith("/users", search, { status: value }),
                label,
                active: (search.status || undefined) === value,
              }))}
            />
          }
        >
          <FilterBar
            pathname="/users"
            search={search}
            keep={["status"]}
            labels={{ q: "Email", created_from: "From", created_to: "To" }}
          >
            <Field label="Email starts with" className="min-w-56 flex-1">
              <Input
                dense
                name="q"
                icon={<SearchIcon />}
                defaultValue={search.q}
                placeholder="name@company.com"
                autoComplete="off"
              />
            </Field>
            <Field label="Joined from (UTC)" className="w-44">
              <Input dense name="created_from" type="date" defaultValue={search.created_from} />
            </Field>
            <Field label="Joined to (UTC)" className="w-44">
              <Input dense name="created_to" type="date" defaultValue={search.created_to} />
            </Field>
          </FilterBar>
          {page.items.length === 0 ? (
            <EmptyReadState
              resource="users"
              title={filtered ? "No users match these filters" : "No user accounts yet"}
              description={
                filtered
                  ? "Try a shorter email prefix, another status, or a wider date range."
                  : "Accounts appear here as soon as people sign up."
              }
              resetHref={filtered ? "/users" : undefined}
            />
          ) : (
            <Table
              caption="User accounts"
              minWidth="min-w-[36rem]"
              head={
                <>
                  <Th>Account</Th>
                  <Th>Status</Th>
                  <Th>User id</Th>
                  <Th align="right">Joined</Th>
                </>
              }
            >
              {page.items.map((user) => (
                <Tr key={user.id} interactive>
                  <Td>
                    <span className="flex min-w-0 items-center gap-3">
                      <Avatar name={user.email} size="sm" />
                      <RowLink href={`/users/${user.id}`}>{user.email}</RowLink>
                    </span>
                  </Td>
                  <Td>
                    <StatusBadge status={user.status} />
                  </Td>
                  <Td muted className="font-mono text-xs">
                    {shortId(user.id)}
                  </Td>
                  <Td align="right" muted>
                    <Timestamp value={user.created_at} dateOnly />
                  </Td>
                </Tr>
              ))}
            </Table>
          )}
          <CursorPager
            pathname="/users"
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
      return <InvalidFilter resetHref="/users" />;
    }
    throw error;
  }
}
