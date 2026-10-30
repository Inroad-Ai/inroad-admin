import Link from "next/link";
import { redirect } from "next/navigation";

import { AutoRefresh } from "@/components/composed/AutoRefresh";
import { AccessDenied, EmptyReadState } from "@/components/composed/ReadState";
import { CursorPager } from "@/components/composed/CursorPager";
import { AdminApiError } from "@/lib/api/admin";
import { getFailures } from "@/lib/api/phase1";
import { getAdminSessionToken } from "@/lib/auth/session";

export default async function FailuresPage({
  searchParams,
}: {
  searchParams: Promise<{ cursor?: string }>;
}) {
  const search = await searchParams;
  const token = await getAdminSessionToken();
  if (!token) return null;
  try {
    const page = await getFailures(token, search.cursor);
    return (
      <section>
        <AutoRefresh />
        <p className="font-mono text-sm uppercase tracking-utility text-signal-amber">Failures</p>
        <h1 className="mt-2 text-3xl font-semibold">Failed and partial work</h1>
        {page.items.length === 0 ? (
          <EmptyReadState resource="failures" />
        ) : (
          <>
            <div className="mt-6 grid gap-3">
              {page.items.map((failure) => (
                <section
                  key={failure.id}
                  className="rounded-card border border-line bg-surface p-4 text-sm"
                >
                  <Link className="font-medium underline" href={`/runs/${failure.id}`}>
                    {failure.kind} · {failure.status}
                  </Link>
                  <p className="mt-1 text-ink-muted">
                    {failure.error || "Partial research result"}
                  </p>
                  <Link
                    className="mt-2 inline-block text-xs underline text-ink-muted"
                    href={`/users/${failure.user_id}`}
                  >
                    Open user
                  </Link>
                  {failure.company_domain ? (
                    <Link
                      className="ml-3 inline-block text-xs underline text-ink-muted"
                      href={`/users/${failure.user_id}?tab=companies`}
                    >
                      Company: {failure.company_domain}
                    </Link>
                  ) : null}
                </section>
              ))}
            </div>
            <CursorPager pathname="/failures" search={search} nextCursor={page.next_cursor} />
          </>
        )}
      </section>
    );
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 401) redirect("/login");
    if (error instanceof AdminApiError && error.status === 403) return <AccessDenied />;
    throw error;
  }
}
