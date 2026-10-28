import { EmptyState } from "@/components/ui/EmptyState";

export default function OverviewPage() {
  return (
    <section aria-labelledby="overview-heading">
      <p className="font-mono text-sm uppercase tracking-utility text-signal-amber">Overview</p>
      <h1 id="overview-heading" className="mt-2 text-3xl font-semibold">
        Admin foundation is active.
      </h1>
      <EmptyState title="No operational data yet" className="mt-4 max-w-xl text-left">
        Read-only platform metrics and operational controls will appear here after their audited API
        endpoints are implemented.
      </EmptyState>
    </section>
  );
}
