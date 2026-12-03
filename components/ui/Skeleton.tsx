export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-shimmer ${className.includes("rounded-") ? "" : "rounded-nest"} bg-ink/10 ${className}`}
    />
  );
}
