import { CopyButton } from "@/components/composed/run-detail/CopyButton";
import { shortId } from "@/lib/format";

/** Short id, full id one click away. Full ids never push a layout around. */
export function IdChip({ value }: { value: string }) {
  return (
    <span className="relative z-10">
      <CopyButton value={value} label={shortId(value)} look="chip" title={`Copy ${value}`} />
    </span>
  );
}
