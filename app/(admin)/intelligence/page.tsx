import { redirect } from "next/navigation";

import { AccessDenied, ServiceUnavailable } from "@/components/composed/ReadState";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { StatStrip } from "@/components/ui/Stat";
import { AdminApiError } from "@/lib/api/admin";
import { getIntelStats } from "@/lib/api/intelligence";
import { getAdminSessionToken } from "@/lib/auth/session";
import { formatNumber } from "@/lib/format";

export default async function IntelligencePage() {
  const token = await getAdminSessionToken();
  if (!token) redirect("/login");
  try {
    const stats = await getIntelStats(token);
    return (
      <>
        <PageHeader
          title="Intelligence"
          description="The opportunity feed: public signals matched to opted-in users."
        />
        <div className="grid gap-5">
          <StatStrip
            label="Opportunity feed today"
            columns={3}
            items={[
              {
                label: "Signals ingested today",
                value: formatNumber(stats.signals_ingested_today),
                hint: "From the sourcing feed",
              },
              {
                label: "Opted-in profiles",
                value: formatNumber(stats.opted_in_profiles),
                hint: "Scored against each signal",
              },
              {
                label: "Matches created today",
                value: formatNumber(stats.matches_created_today),
                hint: "Shown to users with reasons",
              },
            ]}
          />
          <Panel
            title="Check one customer's feed"
            description="A user's matches, scores and reasons are on their record, under Feed."
            meta={
              <Button href="/users" size="sm" variant="quiet">
                Find a user
              </Button>
            }
          >
            <p className="text-sm text-ink-muted">
              If signals are arriving but no matches appear, check that profiles are opted in, then
              check the intelligence service on System health.
            </p>
          </Panel>
        </div>
      </>
    );
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 401) redirect("/login");
    if (error instanceof AdminApiError && error.status === 403) return <AccessDenied />;
    if (error instanceof AdminApiError && error.status === 503) {
      return <ServiceUnavailable service="Intelligence" retryHref="/intelligence" />;
    }
    throw error;
  }
}
