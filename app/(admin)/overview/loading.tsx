import { Skeleton } from "@/components/ui/Skeleton";

export default function OverviewLoading() {
  return (
    <section aria-label="Loading overview" className="space-y-4">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-9 w-80 max-w-full" />
      <Skeleton className="h-20 w-full max-w-xl" />
    </section>
  );
}
