import { redirect } from "next/navigation";

import { CursorPager } from "@/components/composed/CursorPager";
import { FilterBar } from "@/components/composed/FilterBar";
import { AccessDenied, EmptyReadState, InvalidFilter } from "@/components/composed/ReadState";
import { Field } from "@/components/ui/Field";
import { SearchIcon } from "@/components/ui/Icons";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Dash, RowLink, Table, Td, Th, Tr } from "@/components/ui/Table";
import { Tile } from "@/components/ui/Tile";
import { Timestamp } from "@/components/ui/Timestamp";
import { AdminApiError } from "@/lib/api/admin";
import { getCompanies } from "@/lib/api/companies";
import { getAdminSessionToken } from "@/lib/auth/session";
import { formatNumber } from "@/lib/format";

export default async function CompaniesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cursor?: string }>;
}) {
  const search = await searchParams;
  const token = await getAdminSessionToken();
  if (!token) redirect("/login");
  try {
    const page = await getCompanies(token, { q: search.q, cursor: search.cursor });
    const filtered = Boolean(search.q?.trim());
    return (
      <>
        <PageHeader
          title="Companies"
          description="Every company users have saved, with public research only."
        />
        <Panel flush title="Company directory">
          <FilterBar pathname="/companies" search={search} labels={{ q: "Domain" }}>
            <Field label="Domain starts with" className="min-w-56 max-w-md flex-1">
              <Input
                dense
                name="q"
                icon={<SearchIcon />}
                defaultValue={search.q}
                placeholder="example.com"
                autoComplete="off"
              />
            </Field>
          </FilterBar>
          {page.items.length === 0 ? (
            <EmptyReadState
              resource="companies"
              title={filtered ? "No companies match this domain" : "No companies yet"}
              description={
                filtered
                  ? "Try a shorter domain prefix."
                  : "Companies appear here when a user saves one."
              }
              resetHref={filtered ? "/companies" : undefined}
            />
          ) : (
            <Table
              caption="Companies"
              minWidth="min-w-[32rem]"
              head={
                <>
                  <Th>Company</Th>
                  <Th align="right">Saved by</Th>
                  <Th align="right">Last research</Th>
                </>
              }
            >
              {page.items.map((company) => (
                <Tr key={company.domain} interactive>
                  <Td>
                    <span className="flex min-w-0 items-center gap-3">
                      <Tile name={company.domain} />
                      <RowLink href={`/companies/${encodeURIComponent(company.domain)}`}>
                        {company.domain}
                      </RowLink>
                    </span>
                  </Td>
                  <Td numeric>
                    {formatNumber(company.saved_by_count)}{" "}
                    <span className="text-ink-faint">
                      {company.saved_by_count === 1 ? "user" : "users"}
                    </span>
                  </Td>
                  <Td align="right" muted>
                    {company.last_research_at ? (
                      <Timestamp value={company.last_research_at} />
                    ) : (
                      <Dash />
                    )}
                  </Td>
                </Tr>
              ))}
            </Table>
          )}
          <CursorPager
            pathname="/companies"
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
      return <InvalidFilter resetHref="/companies" />;
    }
    throw error;
  }
}
