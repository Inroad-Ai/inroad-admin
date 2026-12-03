import { redirect } from "next/navigation";

import { AutoRefresh } from "@/components/composed/AutoRefresh";
import { ServiceCard } from "@/components/composed/health/ServiceCard";
import { AccessDenied, EmptyReadState } from "@/components/composed/ReadState";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { SegmentedLinks } from "@/components/ui/SegmentedLinks";
import { StatStrip } from "@/components/ui/Stat";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Dash, Table, Td, Th, Tr } from "@/components/ui/Table";
import { AdminApiError } from "@/lib/api/admin";
import { optional } from "@/lib/api/optional";
import { getHealth, getHealthHistory, getQueues } from "@/lib/api/health";
import { getAdminSessionToken } from "@/lib/auth/session";
import { formatNumber } from "@/lib/format";
import { summarizeHistory, type HealthRange } from "@/lib/health-history";
import { summarizeHealth } from "@/lib/health-summary";
import { hrefWith } from "@/lib/hrefs";

const RANGES: [HealthRange, string][] = [
  ["24h", "24 hours"],
  ["7d", "7 days"],
];

export default async function HealthPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const range: HealthRange = (await searchParams).range === "7d" ? "7d" : "24h";
  const token = await getAdminSessionToken();
  if (!token) redirect("/login");
  try {
    const [health, queues] = await Promise.all([getHealth(token), getQueues(token)]);
    const histories = await Promise.all(
      health.map((sample) => optional(getHealthHistory(token, sample.service, range))),
    );
    const summary = summarizeHealth(health, queues);
    return (
      <>
        <AutoRefresh intervalMs={range === "24h" ? 30_000 : 120_000} />
        <PageHeader
          title="System health"
          description="Every service is checked once a minute. This page refreshes itself."
          actions={
            <SegmentedLinks
              label="History range"
              items={RANGES.map(([value, label]) => ({
                href: hrefWith("/health", {}, { range: value }),
                label,
                active: value === range,
              }))}
            />
          }
        />
        <div className="grid gap-5">
          <StatStrip
            label="System summary"
            items={[
              { label: "Status", value: summary.title, hint: summary.detail },
              { label: "Services ok", value: `${summary.servicesOk} of ${health.length}` },
              { label: "Workers healthy", value: `${summary.workersOk} of ${queues.length}` },
              { label: "Queued jobs", value: formatNumber(summary.queued) },
            ]}
          />
          {health.length ? (
            <div className="grid items-start gap-5 xl:grid-cols-2">
              {health.map((sample, index) => {
                const history = histories[index];
                return (
                  <ServiceCard
                    key={sample.service}
                    sample={sample}
                    range={range}
                    history={history ? summarizeHistory(history.items, range) : null}
                  />
                );
              })}
            </div>
          ) : (
            <Card padding="none">
              <EmptyReadState
                resource="health samples"
                description="The admin worker writes the first sample within a minute of starting."
              />
            </Card>
          )}
          <Panel flush title="Queues" description="Waiting jobs and the worker that serves them.">
            {queues.length ? (
              <Table
                caption="Job queues"
                minWidth="min-w-[36rem]"
                head={
                  <>
                    <Th>Queue</Th>
                    <Th>Worker</Th>
                    <Th align="right">Waiting jobs</Th>
                    <Th>Last heartbeat</Th>
                  </>
                }
              >
                {queues.map((queue) => (
                  <Tr key={queue.queue}>
                    <Td className="font-mono text-xs">{queue.queue}</Td>
                    <Td>
                      <StatusBadge status={queue.worker_healthy ? "healthy" : "missing"} />
                    </Td>
                    <Td numeric>{formatNumber(queue.depth)}</Td>
                    <Td muted className="font-mono text-xs">
                      {queue.health_check || <Dash />}
                    </Td>
                  </Tr>
                ))}
              </Table>
            ) : (
              <EmptyReadState resource="queues" />
            )}
          </Panel>
        </div>
      </>
    );
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 401) redirect("/login");
    if (error instanceof AdminApiError && error.status === 403) return <AccessDenied />;
    throw error;
  }
}
