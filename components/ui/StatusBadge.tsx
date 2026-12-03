import { humanize } from "@/lib/format";

import { Badge, type BadgeTone } from "./Badge";

/** Every status the admin API returns, in one place, so "completed" is never
 * green on one page and amber on the next. Unknown values stay neutral. */
const TONES: Record<string, BadgeTone> = {
  active: "success",
  ok: "success",
  completed: "success",
  complete: "success",
  succeeded: "success",
  success: "success",
  connected: "success",
  valid: "success",
  healthy: "success",
  sent: "success",
  partial: "warning",
  degraded: "warning",
  unverified: "warning",
  refused: "warning",
  unread: "warning",
  paused: "warning",
  invalid: "rose",
  failed: "rose",
  error: "rose",
  down: "rose",
  disabled: "rose",
  missing: "rose",
  cancelled: "neutral",
  running: "teal",
  queued: "neutral",
  pending: "neutral",
};

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  return (
    <Badge tone={TONES[status.toLowerCase()] ?? "neutral"} dot>
      {label ?? humanize(status)}
    </Badge>
  );
}
