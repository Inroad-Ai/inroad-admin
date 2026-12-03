export type StripStatus = "ok" | "degraded" | "down" | "none";

const FILL: Record<StripStatus, string> = {
  ok: "bg-success",
  degraded: "bg-warning",
  down: "bg-muted-rose",
  none: "bg-ink/10",
};
const HEIGHT: Record<StripStatus, string> = {
  ok: "h-full",
  degraded: "h-2/3",
  down: "h-1/3",
  none: "h-full",
};

/** Status over time, oldest left. Height repeats the status, so it reads
 * without colour. */
export function StatusStrip({
  label,
  cells,
}: {
  label: string;
  cells: { key: string; status: StripStatus; title: string }[];
}) {
  return (
    <div role="img" aria-label={label} className="flex h-7 items-end gap-0.5">
      {cells.map((cell) => (
        <span key={cell.key} title={cell.title} className="flex h-full flex-1 items-end">
          <span className={`w-full rounded-sm ${FILL[cell.status]} ${HEIGHT[cell.status]}`} />
        </span>
      ))}
    </div>
  );
}
