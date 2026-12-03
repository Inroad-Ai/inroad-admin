import { Badge } from "@/components/ui/Badge";
import { humanize } from "@/lib/format";

export function Chips({ values, empty = "None" }: { values: string[]; empty?: string }) {
  if (!values.length) return <span className="text-ink-muted">{empty}</span>;
  return (
    <span className="flex flex-wrap gap-1.5">
      {values.map((value) => (
        <Badge key={value}>{humanize(value)}</Badge>
      ))}
    </span>
  );
}
