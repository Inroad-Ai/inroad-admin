/** A share of a whole, 0 to 100. The value is always printed beside it. */
export function Meter({
  percent,
  tone = "teal",
  className = "",
}: {
  percent: number;
  tone?: "teal" | "amber" | "rose";
  className?: string;
}) {
  const fill = { teal: "bg-signal-teal", amber: "bg-signal-amber", rose: "bg-muted-rose" }[tone];
  const track = {
    teal: "bg-signal-teal/15",
    amber: "bg-signal-amber/15",
    rose: "bg-muted-rose/15",
  }[tone];
  return (
    <div aria-hidden className={`h-2 overflow-hidden rounded-full ${track} ${className}`}>
      <div
        className={`h-full rounded-full ${fill}`}
        style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
      />
    </div>
  );
}
