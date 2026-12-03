"use client";

import { useActionState, useState } from "react";

import { ActionDialog, ActionResult, NoteField } from "@/components/composed/ActionDialog";
import { Button } from "@/components/ui/Button";
import { rerunResearchAction, type OperationState } from "@/lib/actions/operations";

const INITIAL: OperationState = { ok: false, code: "idle", message: "" };

export function CompanyActions({
  domain,
  label = "Re-run research",
  variant = "quiet",
  className = "",
}: {
  domain: string;
  label?: string;
  variant?: "primary" | "quiet";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(rerunResearchAction, INITIAL);
  return (
    <div className={className}>
      <Button size="sm" variant={variant} onClick={() => setOpen(true)}>
        {label}
      </Button>
      <ActionDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Re-run company research"
        action={action}
        submitLabel="Queue research"
        pending={pending}
      >
        <input type="hidden" name="domain" value={domain} />
        <input type="hidden" name="reason" value="operations" />
        <p className="text-sm text-ink-muted">
          This queues a forced refresh through the normal worker.
        </p>
        <NoteField />
        <ActionResult {...state} />
      </ActionDialog>
    </div>
  );
}
