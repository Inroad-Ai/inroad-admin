import { redirect } from "next/navigation";

import { CompanyActions } from "@/components/composed/CompanyActions";
import { AccessDenied, RecordNotFound } from "@/components/composed/ReadState";
import { RunActions } from "@/components/composed/RunActions";
import { CopyButton } from "@/components/composed/run-detail/CopyButton";
import { RequestJourney } from "@/components/composed/run-detail/RequestJourney";
import { RunIssues } from "@/components/composed/run-detail/RunIssues";
import {
  OutsideServices,
  TimeByService,
  UserResult,
} from "@/components/composed/run-detail/RunOutcomePanels";
import { PILL_BASE, STATUS_PILL } from "@/components/composed/run-detail/run-styles";
import { type Kpi, RunVerdict } from "@/components/composed/run-detail/RunVerdict";
import { IdChip } from "@/components/composed/users/IdChip";
import { PageHeader } from "@/components/ui/PageHeader";
import { CellLink } from "@/components/ui/Table";
import { Timestamp } from "@/components/ui/Timestamp";
import { AdminApiError, getAdminMe } from "@/lib/api/admin";
import { getRun } from "@/lib/api/runs";
import { getAdminSessionToken } from "@/lib/auth/session";
import { env } from "@/lib/env";
import { can } from "@/lib/permissions";
import {
  buildReport,
  providerRows,
  stepCounts,
  timeByService,
  userResult,
} from "@/lib/run-findings";
import { buildVerdict, categoriesFound, findIssues } from "@/lib/run-issues";
import { formatDuration, humanize } from "@/lib/format";
import { buildJourney, type StepStatus } from "@/lib/run-journey";

const RUN_STATUS: Record<string, { status: StepStatus; label: string }> = {
  completed: { status: "ok", label: "Completed" },
  partial: { status: "warn", label: "Partial result" },
  failed: { status: "failed", label: "Failed" },
  running: { status: "running", label: "Running" },
  pending: { status: "waiting", label: "Pending" },
};

export default async function RunDetailPage({ params }: { params: Promise<{ runId: string }> }) {
  const [{ runId }, token] = await Promise.all([params, getAdminSessionToken()]);
  if (!token) redirect("/login");
  try {
    const [run, admin] = await Promise.all([getRun(token, runId), getAdminMe(token)]);
    const pageUrl = `${env.INROAD_ADMIN_APP_URL.replace(/\/$/, "")}/runs/${run.id}`;
    const diagnostics = run.research ?? null;
    const sourcing = diagnostics?.sourcing_run ?? null;
    const journey = buildJourney(run);
    const issues = findIssues(run, journey);
    const verdict = buildVerdict(run, issues);
    const counts = stepCounts(journey);
    const status = RUN_STATUS[run.status] ?? {
      status: "waiting" as StepStatus,
      label: humanize(run.status),
    };
    const { found, total } = categoriesFound(run);
    const canRetry = run.status === "failed" && can(admin.permissions, "runs.retry");
    const canCancel =
      ["pending", "running"].includes(run.status) && can(admin.permissions, "runs.cancel");
    const canRerun =
      Boolean(diagnostics && run.company_domain) &&
      can(admin.permissions, "companies.rerun_research");

    const kpis: Kpi[] = [
      {
        label: "Result",
        value: status.label.replace(" result", ""),
        sub: verdict.tone === "ok" ? "no problems recorded" : "see what went wrong",
        status: status.status,
      },
      {
        label: "Total time",
        value: formatDuration(journey.total),
        sub: diagnostics ? "research to people and news" : "first step to last",
      },
      total
        ? {
            label: "Data collected",
            value: `${found} of ${total}`,
            sub: "categories with results",
            status: found === 0 ? "failed" : found < total ? "warn" : "ok",
          }
        : {
            label: "Failed steps",
            value: String(counts.failed),
            sub: `of ${journey.steps.length} recorded`,
            status: counts.failed ? "failed" : "ok",
          },
    ];

    return (
      <>
        <PageHeader
          back={{ href: "/runs", label: "Runs" }}
          title={
            <span className="flex flex-wrap items-center gap-3">
              <span className="break-all">{run.company_domain ?? humanize(run.kind)}</span>
              <span className={`${PILL_BASE} ${STATUS_PILL[status.status]} tracking-normal`}>
                {status.label}
              </span>
            </span>
          }
          description={
            <span className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <span>{diagnostics ? "Company research" : `${humanize(run.kind)} run`}</span>
              <span>
                Started{" "}
                <Timestamp value={sourcing?.created_at ?? run.started_at ?? run.created_at} />
              </span>
              {diagnostics ? (
                <span>
                  Saved <Timestamp value={run.created_at} />
                </span>
              ) : null}
              {sourcing ? <span>Attempt {sourcing.attempt}</span> : null}
              <CellLink href={`/users/${run.user_id}`}>Open user</CellLink>
              <IdChip value={run.id} />
            </span>
          }
          actions={
            <>
              <CopyButton value={pageUrl} label="Copy link" copiedLabel="Link copied" />
              <CopyButton
                value={buildReport(run, journey, issues, verdict, pageUrl)}
                label="Copy report"
                copiedLabel="Report copied"
                title="Copy a plain-text report: ids, errors, fixes and timings, no customer email"
              />
              {canRetry || canCancel ? (
                <RunActions runId={run.id} canRetry={canRetry} canCancel={canCancel} />
              ) : null}
              {canRerun && run.company_domain ? (
                <CompanyActions
                  domain={run.company_domain}
                  variant={canRetry ? "quiet" : "primary"}
                />
              ) : null}
            </>
          }
        />
        <div className="grid gap-5">
          <RunVerdict verdict={verdict} kpis={kpis} counts={counts} />
          <RunIssues issues={issues} />
          <RequestJourney journey={journey} />
          <div className="grid gap-5 xl:grid-cols-2">
            <TimeByService services={timeByService(journey)} total={journey.total} />
            {diagnostics?.coverage.length ? (
              <UserResult categories={userResult(run, journey)} />
            ) : null}
          </div>
          {diagnostics ? (
            <OutsideServices rows={providerRows(run)} pages={diagnostics.sources} />
          ) : null}
        </div>
      </>
    );
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 401) redirect("/login");
    if (error instanceof AdminApiError && error.status === 403) return <AccessDenied />;
    if (error instanceof AdminApiError && (error.status === 404 || error.status === 422)) {
      return <RecordNotFound resource="run" listHref="/runs" />;
    }
    throw error;
  }
}
