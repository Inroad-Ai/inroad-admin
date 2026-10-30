import { EmptyState } from "@/components/ui/EmptyState";

export default function OverviewPage() {
  return (
    <section aria-labelledby="overview-heading">
      <p className="font-mono text-sm uppercase tracking-utility text-signal-amber">Overview</p>
      <h1 id="overview-heading" className="mt-2 text-3xl font-semibold">
        Admin foundation is active.
      </h1>
      <section className="mt-4 max-w-xl rounded-card bg-surface p-6 shadow-card">
        <h2 className="font-sans-semibold">No operational data yet</h2>
        <EmptyState className="mt-2">
          Read-only platform metrics and operational controls will appear here after their audited
          API endpoints are implemented.
        </EmptyState>
      </section>
    </section>
  );
}
