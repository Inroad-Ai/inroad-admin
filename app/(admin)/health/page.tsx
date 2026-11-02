import { AutoRefresh } from "@/components/composed/AutoRefresh";
import { EmptyReadState } from "@/components/composed/ReadState";
import { Card } from "@/components/ui/Card";
import { Timestamp } from "@/components/ui/Timestamp";
import { getHealth, getHealthHistory, getQueues } from "@/lib/api/phase3";
import { getAdminSessionToken } from "@/lib/auth/session";

export default async function HealthPage() {
  const token = await getAdminSessionToken();
  const [health, queues] = await Promise.all([getHealth(token!), getQueues(token!)]);
  const history = health[0] ? await getHealthHistory(token!, health[0].service) : null;
  return (
    <section>
      <AutoRefresh intervalMs={30_000} />
      <p className="eyebrow">Auto-sampled every minute</p>
      <h1>System health</h1>
      {health.length === 0 ? <EmptyReadState resource="health samples" /> : null}
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {health.map((sample) => (
          <Card key={sample.service} as="article" padding="sm" className="border border-line">
            <p className="font-mono text-xs uppercase text-ink-faint">{sample.service}</p>
            <p
              className={`mt-2 text-xl font-semibold ${sample.status === "ok" ? "text-success" : "text-error"}`}
            >
              {sample.status}
            </p>
            <p className="mt-2 text-xs text-ink-muted">
              <Timestamp value={sample.checked_at} />
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              {sample.latency_ms === null ? "No latency recorded" : `${sample.latency_ms} ms`}
            </p>
          </Card>
        ))}
      </div>
      {history ? (
        <Card as="section" className="mt-8" padding="md">
          <h2>Recent samples: {history.service}</h2>
          <p className="mt-2 text-sm text-ink-muted">
            {history.items.length} samples in the last 24 hours. Each sample records readiness,
            latency, and dependency state.
          </p>
        </Card>
      ) : null}
      <h2 className="mt-10">Queues</h2>
      <div className="mt-3 grid gap-3">
        {queues.map((queue) => (
          <Card key={queue.queue} padding="sm" className="border border-line">
            <strong>{queue.queue}</strong>
            <span className="ml-4">Depth: {queue.depth}</span>
            <span className="ml-4">Worker: {queue.worker_healthy ? "healthy" : "missing"}</span>
          </Card>
        ))}
      </div>
    </section>
  );
}
