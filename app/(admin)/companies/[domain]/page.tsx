import { redirect } from "next/navigation";

import { CompanyActions } from "@/components/composed/CompanyActions";
import { AccessDenied, EmptyReadState, RecordNotFound } from "@/components/composed/ReadState";
import { StructuredValue } from "@/components/composed/StructuredValue";
import { Button } from "@/components/ui/Button";
import { ExternalLinkIcon } from "@/components/ui/Icons";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { StatStrip } from "@/components/ui/Stat";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Dash, Table, Td, Th, Tr } from "@/components/ui/Table";
import { Tile } from "@/components/ui/Tile";
import { Timestamp } from "@/components/ui/Timestamp";
import { AdminApiError, getAdminMe } from "@/lib/api/admin";
import { getCompany } from "@/lib/api/companies";
import { getAdminSessionToken } from "@/lib/auth/session";
import { parseCompanySourcing, type CompanySourcing } from "@/lib/company-sourcing";
import { elapsedBetween, formatNumber, shortId } from "@/lib/format";
import { can } from "@/lib/permissions";

export default async function CompanyDetailPage({
  params,
}: {
  params: Promise<{ domain: string }>;
}) {
  const domain = decodeURIComponent((await params).domain);
  const token = await getAdminSessionToken();
  if (!token) redirect("/login");
  try {
    const [company, admin] = await Promise.all([getCompany(token, domain), getAdminMe(token)]);
    const sourcing = parseCompanySourcing(company.sourcing);
    return (
      <>
        <PageHeader
          back={{ href: "/companies", label: "Companies" }}
          title={
            <span className="flex items-center gap-4">
              <Tile name={company.domain} size="lg" />
              <span className="min-w-0 break-all">{company.domain}</span>
            </span>
          }
          actions={
            <>
              <Button
                href={`https://${company.domain}`}
                prefetch={false}
                target="_blank"
                rel="noopener noreferrer nofollow"
                size="sm"
                variant="ghost"
                icon={<ExternalLinkIcon />}
                iconPosition="end"
              >
                Open site
              </Button>
              {can(admin.permissions, "companies.rerun_research") ? (
                <CompanyActions domain={company.domain} variant="primary" className="" />
              ) : null}
            </>
          }
        />
        <div className="grid gap-5">
          <StatStrip
            label="Company summary"
            items={[
              { label: "Saved by users", value: formatNumber(company.saved_by_count) },
              {
                label: "Last research",
                value: company.last_research_at ? (
                  <Timestamp value={company.last_research_at} dateOnly />
                ) : (
                  "Never"
                ),
              },
              {
                label: "People found",
                value: sourcing ? formatNumber(sourcing.people_count) : "Unknown",
              },
              {
                label: "Signals found",
                value: sourcing ? formatNumber(sourcing.signals_count) : "Unknown",
              },
            ]}
          />
          {sourcing ? (
            <ResearchRuns sourcing={sourcing} />
          ) : (
            <Panel
              title="Sourcing record"
              description={company.sourcing ? "What sourcing holds for this domain." : undefined}
            >
              {company.sourcing ? (
                <div className="text-sm">
                  <StructuredValue value={company.sourcing} />
                </div>
              ) : (
                <p className="text-sm text-ink-muted">
                  Sourcing returned nothing for this company. It may never have been researched, or
                  the service may be unavailable.
                </p>
              )}
            </Panel>
          )}
        </div>
      </>
    );
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 401) redirect("/login");
    if (error instanceof AdminApiError && error.status === 403) return <AccessDenied />;
    if (error instanceof AdminApiError && error.status === 404) {
      return <RecordNotFound resource="company" listHref="/companies" />;
    }
    throw error;
  }
}

/** Sourcing's own run ids. They are not admin run ids, so they do not link. */
function ResearchRuns({ sourcing }: { sourcing: CompanySourcing }) {
  return (
    <Panel flush title="Recent research" description="Sourcing runs for this domain, newest first.">
      {sourcing.recent_runs.length === 0 ? (
        <EmptyReadState
          resource="research runs"
          title="Never researched"
          description="Re-run research to collect public data for this company."
        />
      ) : (
        <Table
          caption="Recent sourcing runs"
          head={
            <>
              <Th>Sourcing run</Th>
              <Th>Status</Th>
              <Th>Error code</Th>
              <Th align="right">Duration</Th>
              <Th align="right">Started</Th>
            </>
          }
        >
          {sourcing.recent_runs.map((run) => (
            <Tr key={run.id}>
              <Td className="font-mono text-xs">{shortId(run.id)}</Td>
              <Td>
                <StatusBadge status={run.status} />
              </Td>
              <Td error={Boolean(run.error_code)} className="font-mono text-xs">
                {run.error_code || <Dash />}
              </Td>
              <Td numeric muted>
                {elapsedBetween(run.created_at, run.completed_at) ?? <Dash />}
              </Td>
              <Td align="right" muted>
                <Timestamp value={run.created_at} />
              </Td>
            </Tr>
          ))}
        </Table>
      )}
    </Panel>
  );
}
