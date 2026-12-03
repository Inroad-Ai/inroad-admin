import { redirect } from "next/navigation";

import { CursorPager } from "@/components/composed/CursorPager";
import { FilterBar } from "@/components/composed/FilterBar";
import { parseRange, RangeTabs } from "@/components/composed/RangeTabs";
import {
  AccessDenied,
  EmptyReadState,
  InvalidFilter,
  ServiceUnavailable,
} from "@/components/composed/ReadState";
import { SourceActions } from "@/components/composed/SourceActions";
import { RunOutcomes } from "@/components/composed/sourcing/RunOutcomes";
import { Badge } from "@/components/ui/Badge";
import { CounterList } from "@/components/ui/DetailList";
import { Field } from "@/components/ui/Field";
import { SearchIcon } from "@/components/ui/Icons";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { SegmentedLinks } from "@/components/ui/SegmentedLinks";
import { StatStrip } from "@/components/ui/Stat";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CellStack, Dash, Table, Td, Th, Tr } from "@/components/ui/Table";
import { Timestamp } from "@/components/ui/Timestamp";
import { AdminApiError, getAdminMe } from "@/lib/api/admin";
import { getSourcingSources, getSourcingStats } from "@/lib/api/sourcing";
import { getAdminSessionToken } from "@/lib/auth/session";
import { formatCompact, formatNumber, formatRatio, humanize } from "@/lib/format";
import { hrefWith } from "@/lib/hrefs";
import { can } from "@/lib/permissions";

type SourcingSearch = { provider?: string; failing?: string; cursor?: string; range?: string };

export default async function SourcingPage({
  searchParams,
}: {
  searchParams: Promise<SourcingSearch>;
}) {
  const search = await searchParams;
  const range = parseRange(search.range);
  const failing = search.failing === "true";
  const filtered = failing || Boolean(search.provider?.trim());
  const token = await getAdminSessionToken();
  if (!token) redirect("/login");
  try {
    const [stats, sources, admin] = await Promise.all([
      getSourcingStats(token, range),
      getSourcingSources(token, { provider: search.provider, failing, cursor: search.cursor }),
      getAdminMe(token),
    ]);
    const actions = {
      canPause: can(admin.permissions, "sourcing.pause_source"),
      canResume: can(admin.permissions, "sourcing.resume_source"),
      canScan: can(admin.permissions, "sourcing.trigger_scan"),
    };
    const showActions = actions.canPause || actions.canResume || actions.canScan;
    const runTotal = Object.values(stats.runs)
      .flatMap((outcomes) => Object.values(outcomes))
      .reduce((sum, count) => sum + count, 0);
    return (
      <>
        <PageHeader
          title="Sourcing"
          description="What the sourcing service read from the outside world, and the sources it reads."
          actions={<RangeTabs pathname="/sourcing" range={range} search={search} />}
        />
        <div className="grid gap-5">
          <StatStrip
            label="Sourcing summary"
            items={[
              { label: "Sourcing runs", value: formatNumber(runTotal) },
              { label: "Olostep requests", value: formatNumber(stats.olostep_requests) },
              { label: "Cache hit rate", value: formatRatio(stats.cache_hit_rate) },
              {
                label: "Sources paused",
                value: formatNumber(stats.sources_paused),
                hint: "Right now",
              },
            ]}
          />
          <div className="grid items-start gap-5 xl:grid-cols-3">
            <div className="min-w-0 xl:col-span-2">
              <RunOutcomes runs={stats.runs} />
            </div>
            <Panel title="Extraction models" description="Model work done while reading pages.">
              <CounterList
                rows={[
                  ["Calls", formatNumber(stats.extraction_llm_calls)],
                  ["Input tokens", formatCompact(stats.extraction_input_tokens)],
                  ["Output tokens", formatCompact(stats.extraction_output_tokens)],
                ]}
              />
            </Panel>
          </div>
          <Panel
            flush
            id="sources"
            title="Signal sources"
            description="Feeds and job boards the service polls."
            meta={
              <SegmentedLinks
                label="Source state"
                items={[
                  {
                    href: hrefWith("/sourcing", search, { failing: undefined }),
                    label: "All",
                    active: !failing,
                  },
                  {
                    href: hrefWith("/sourcing", search, { failing: "true" }),
                    label: "Failing",
                    active: failing,
                  },
                ]}
              />
            }
          >
            <FilterBar
              pathname="/sourcing"
              search={search}
              keep={["range", "failing"]}
              labels={{ provider: "Provider" }}
            >
              <Field label="Provider" className="min-w-56 max-w-md flex-1">
                <Input
                  dense
                  name="provider"
                  icon={<SearchIcon />}
                  defaultValue={search.provider}
                  placeholder="greenhouse"
                  autoComplete="off"
                />
              </Field>
            </FilterBar>
            {sources.items.length === 0 ? (
              <EmptyReadState
                resource="signal sources"
                title={filtered ? "No sources match these filters" : "No signal sources yet"}
                resetHref={
                  filtered
                    ? hrefWith("/sourcing", search, { provider: undefined, failing: undefined })
                    : undefined
                }
              />
            ) : (
              <Table
                caption="Signal sources"
                minWidth="min-w-[56rem]"
                head={
                  <>
                    <Th>Source</Th>
                    <Th>Provider</Th>
                    <Th>Last outcome</Th>
                    <Th align="right">Failures in a row</Th>
                    <Th align="right">Last fetched</Th>
                    {showActions ? (
                      <Th align="right">
                        <span className="sr-only">Actions</span>
                      </Th>
                    ) : null}
                  </>
                }
              >
                {sources.items.map((source) => {
                  const paused = Boolean(source.paused_at);
                  return (
                    <Tr key={source.id}>
                      <Td>
                        <CellStack
                          title={<span className="font-sans-semibold">{source.domain}</span>}
                          detail={humanize(source.kind)}
                        />
                      </Td>
                      <Td muted>{humanize(source.provider)}</Td>
                      <Td>
                        <span className="flex flex-wrap gap-1.5">
                          {source.last_fetch_outcome ? (
                            <Badge
                              tone={source.last_fetch_outcome === "ok" ? "success" : "rose"}
                              dot
                            >
                              {humanize(source.last_fetch_outcome)}
                            </Badge>
                          ) : (
                            <Dash />
                          )}
                          {paused ? <StatusBadge status="paused" /> : null}
                        </span>
                      </Td>
                      <Td numeric error={source.consecutive_failures > 0}>
                        {formatNumber(source.consecutive_failures)}
                      </Td>
                      <Td align="right" muted>
                        {source.last_fetched_at ? (
                          <Timestamp value={source.last_fetched_at} />
                        ) : (
                          <Dash />
                        )}
                      </Td>
                      {showActions ? (
                        <Td align="right">
                          <SourceActions
                            sourceId={source.id}
                            sourceKey={source.source_key}
                            paused={paused}
                            {...actions}
                          />
                        </Td>
                      ) : null}
                    </Tr>
                  );
                })}
              </Table>
            )}
            <CursorPager
              pathname="/sourcing"
              search={search}
              nextCursor={sources.next_cursor}
              count={sources.items.length}
            />
          </Panel>
        </div>
      </>
    );
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 401) redirect("/login");
    if (error instanceof AdminApiError && error.status === 403) return <AccessDenied />;
    if (error instanceof AdminApiError && error.status === 503) {
      return <ServiceUnavailable service="Sourcing" retryHref="/sourcing" />;
    }
    if (error instanceof AdminApiError && error.status === 422) {
      return <InvalidFilter resetHref="/sourcing" />;
    }
    throw error;
  }
}
