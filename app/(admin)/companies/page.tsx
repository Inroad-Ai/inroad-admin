import Link from "next/link";

import { CursorPager } from "@/components/composed/CursorPager";
import { EmptyReadState } from "@/components/composed/ReadState";
import { Timestamp } from "@/components/ui/Timestamp";
import { getCompanies } from "@/lib/api/phase3";
import { getAdminSessionToken } from "@/lib/auth/session";

export default async function CompaniesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cursor?: string }>;
}) {
  const search = await searchParams;
  const token = await getAdminSessionToken();
  const page = await getCompanies(token!, { q: search.q, cursor: search.cursor });
  return (
    <section>
      <p className="eyebrow">Cross-user public data</p>
      <h1>Companies</h1>
      <form className="mt-6 flex max-w-lg gap-2" action="/companies">
        <input
          name="q"
          defaultValue={search.q}
          placeholder="Filter by domain prefix"
          className="min-w-0 flex-1 rounded-card border border-line bg-surface px-3 py-2 text-sm"
        />
        <button className="rounded-card bg-signal-amber px-4 py-2 text-sm font-semibold text-on-amber">
          Filter
        </button>
      </form>
      {page.items.length === 0 ? <EmptyReadState resource="companies" /> : null}
      <div className="mt-6 overflow-x-auto rounded-card border border-line">
        <table className="w-full text-left text-sm">
          <thead>
            <tr>
              <th>Domain</th>
              <th>Saved by</th>
              <th>Last research</th>
            </tr>
          </thead>
          <tbody>
            {page.items.map((company) => (
              <tr key={company.domain} className="border-t border-line">
                <td className="p-3">
                  <Link href={`/companies/${company.domain}`} className="text-signal-amber">
                    {company.domain}
                  </Link>
                </td>
                <td>{company.saved_by_count}</td>
                <td>
                  {company.last_research_at ? <Timestamp value={company.last_research_at} /> : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <CursorPager pathname="/companies" search={search} nextCursor={page.next_cursor} />
    </section>
  );
}
