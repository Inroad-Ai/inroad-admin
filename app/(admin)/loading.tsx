import { Skeleton } from "@/components/ui/Skeleton";

/** Same blocks in the same places as a loaded page, so nothing jumps. */
export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="grid grid-cols-1 gap-5">
      <div className="mb-1">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="mt-3 h-4 w-96 max-w-full" />
      </div>
      <Skeleton className="h-32 w-full rounded-card" />
      <Skeleton className="h-96 w-full rounded-card" />
    </div>
  );
}
