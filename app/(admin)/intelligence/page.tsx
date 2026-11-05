import { Card } from "@/components/ui/Card";
import { getIntelStats } from "@/lib/api/phase3";
import { getAdminSessionToken } from "@/lib/auth/session";

export default async function IntelligencePage() {
  const token = await getAdminSessionToken();
  const stats = await getIntelStats(token!);
  return (
    <section>
      <p className="eyebrow">Trusted intelligence service</p>
      <h1>Intelligence</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Card padding="md">
          <p className="text-sm text-ink-muted">Opted-in profiles</p>
          <p className="mt-2 text-2xl font-semibold">{stats.opted_in_profiles}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-ink-muted">Matches today</p>
          <p className="mt-2 text-2xl font-semibold">{stats.matches_created_today}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-ink-muted">Signals today</p>
          <p className="mt-2 text-2xl font-semibold">{stats.signals_ingested_today}</p>
        </Card>
      </div>
    </section>
  );
}
