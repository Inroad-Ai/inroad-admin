import { CursorPager } from "@/components/composed/CursorPager";
import { EmptyReadState } from "@/components/composed/ReadState";
import { SourceActions } from "@/components/composed/SourceActions";
import { Card } from "@/components/ui/Card";
import { Timestamp } from "@/components/ui/Timestamp";
import { getAdminMe } from "@/lib/api/admin";
import { getSourcingSources, getSourcingStats } from "@/lib/api/phase3";
import { getAdminSessionToken } from "@/lib/auth/session";
import { can } from "@/lib/permissions";

export default async function SourcingPage({
  searchParams,
}: {
  searchParams: Promise<{
    provider?: string;
    failing?: string;
    cursor?: string;
    range?: "7d" | "30d" | "90d";
  }>;
}) {
  const search = await searchParams;
  const token = await getAdminSessionToken();
  const [stats, sources, admin] = await Promise.all([
    getSourcingStats(token!, search.range),
    getSourcingSources(token!, {
      provider: search.provider,
      failing: search.failing === "true",
      cursor: search.cursor,
    }),
    getAdminMe(token!),
  ]);
  return (
    <section>
      <p className="eyebrow">Trusted sourcing service</p>
      <h1>Sourcing</h1>
      <form className="mt-6 flex flex-wrap gap-2" action="/sourcing">
        <input
          name="provider"
          defaultValue={search.provider}
          placeholder="Provider"
          className="rounded-card border border-line bg-surface px-3 py-2 text-sm"
        />
        <label className="flex items-center gap-2 rounded-card border border-line px-3 py-2 text-sm">
          <input
            name="failing"
            type="checkbox"
            value="true"
            defaultChecked={search.failing === "true"}
          />
          Failing only
        </label>
        <button className="rounded-card bg-signal-amber px-4 py-2 text-sm font-semibold text-on-amber">
          Filter
        </button>
      </form>
      <Card className="mt-6" padding="md">
        <dl className="grid gap-3 sm:grid-cols-2">
          {Object.entries(stats.runs).map(([kind, outcomes]) => (
            <div key={kind}>
              <dt className="font-mono text-xs uppercase text-ink-faint">{kind} runs</dt>
              <dd className="mt-1 text-sm text-ink-muted">
                {Object.entries(outcomes)
                  .map(([status, count]) => `${status}: ${count}`)
                  .join(" · ") || "No runs"}
              </dd>
            </div>
          ))}
          <div>
            <dt className="font-mono text-xs uppercase text-ink-faint">Olostep requests</dt>
            <dd className="mt-1 text-sm text-ink-muted">{stats.olostep_requests ?? 0}</dd>
          </div>
          <div>
            <dt className="font-mono text-xs uppercase text-ink-faint">Extraction LLM calls</dt>
            <dd className="mt-1 text-sm text-ink-muted">{stats.extraction_llm_calls ?? 0}</dd>
          </div>
        </dl>
      </Card>
      <h2 className="mt-8">Signal sources</h2>
      {sources.items.length === 0 ? <EmptyReadState resource="signal sources" /> : null}
      <div className="mt-3 overflow-x-auto rounded-card border border-line">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-raised text-ink-muted">
            <tr>
              <th className="p-3">Domain</th>
              <th>Provider</th>
              <th>Kind</th>
              <th>Outcome</th>
              <th>Failures</th>
              <th>Last fetched</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sources.items.map((source) => (
              <tr key={source.id} className="border-t border-line">
                {(() => {
                  const paused = "paused_at" in source && Boolean(source.paused_at);
                  return (
                    <>
                      <td className="p-3">{source.domain}</td>
                      <td>{source.provider}</td>
                      <td>
                        {source.kind}
                        {paused ? " (paused)" : ""}
                      </td>
                      <td>{source.last_fetch_outcome ?? "—"}</td>
                      <td>{source.consecutive_failures}</td>
                      <td>
                        {source.last_fetched_at ? (
                          <Timestamp value={source.last_fetched_at} />
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="p-3">
                        <SourceActions
                          sourceId={source.id}
                          sourceKey={source.source_key}
                          paused={paused}
                          canPause={can(admin.permissions, "sourcing.pause_source")}
                          canResume={can(admin.permissions, "sourcing.resume_source")}
                          canScan={can(admin.permissions, "sourcing.trigger_scan")}
                        />
                      </td>
                    </>
                  );
                })()}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <CursorPager pathname="/sourcing" search={search} nextCursor={sources.next_cursor} />
    </section>
  );
}
