import Link from "next/link";
import { redirect } from "next/navigation";

import { AccessDenied } from "@/components/composed/ReadState";
import { RunActions } from "@/components/composed/RunActions";
import { Card } from "@/components/ui/Card";
import { Timestamp } from "@/components/ui/Timestamp";
import { AdminApiError, getAdminMe } from "@/lib/api/admin";
import { getRun } from "@/lib/api/phase1";
import { getAdminSessionToken } from "@/lib/auth/session";
import { can } from "@/lib/permissions";

export default async function RunDetailPage({ params }: { params: Promise<{ runId: string }> }) {
  const [{ runId }, token] = await Promise.all([params, getAdminSessionToken()]);
  if (!token) return null;
  try {
    const [run, admin] = await Promise.all([getRun(token, runId), getAdminMe(token)]);
    return (
      <section>
        <Link href="/runs" className="text-sm underline text-ink-muted">
          Back to runs
        </Link>
        <h1 className="mt-3 text-3xl font-semibold">{run.kind} run</h1>
        <p className="mt-1 text-sm text-ink-muted">
          {run.status} · created <Timestamp value={run.created_at} />
        </p>
        {run.error ? (
          <p className="mt-4 rounded-nest border border-error/30 bg-error-subtle p-3 text-sm text-error">
            {run.error}
          </p>
        ) : null}
        {run.source === "pipeline" &&
        ((run.status === "failed" && can(admin.permissions, "runs.retry")) ||
          (["pending", "running"].includes(run.status) &&
            can(admin.permissions, "runs.cancel"))) ? (
          <RunActions
            runId={run.id}
            canRetry={run.status === "failed" && can(admin.permissions, "runs.retry")}
            canCancel={
              ["pending", "running"].includes(run.status) && can(admin.permissions, "runs.cancel")
            }
          />
        ) : null}
        <Card className="mt-6 p-5">
          <h2 className="text-lg font-semibold">Pipeline steps</h2>
          {run.pipeline_steps.length ? (
            <ol className="mt-5 border-l border-line pl-5">
              {run.pipeline_steps.map((step) => (
                <li key={step.id} className="relative pb-6 last:pb-0">
                  <span className="absolute -left-[1.7rem] top-1 h-3 w-3 rounded-full border-2 border-surface bg-signal-amber" />
                  <p className="font-medium">{step.step_name}</p>
                  <p className="mt-1 text-sm text-ink-muted">
                    {step.status} · <Timestamp value={step.started_at} />
                  </p>
                  {step.error ? <p className="mt-2 text-sm text-error">{step.error}</p> : null}
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 text-sm text-ink-muted">
              This research run has no pipeline-step records.
            </p>
          )}
        </Card>
      </section>
    );
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 401) redirect("/login");
    if (error instanceof AdminApiError && error.status === 403) return <AccessDenied />;
    throw error;
  }
}
