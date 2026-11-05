"use client";

import { useActionState, useState } from "react";

import { ActionDialog } from "@/components/composed/ActionDialog";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { rerunResearchAction, type OperationState } from "@/lib/actions/operations";

const INITIAL: OperationState = { ok: false, code: "idle", message: "" };

export function CompanyActions({ domain }: { domain: string }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(rerunResearchAction, INITIAL);
  return (
    <div className="mt-5">
      <Button size="sm" variant="quiet" onClick={() => setOpen(true)}>
        Rerun research
      </Button>
      <ActionDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Rerun company research"
        action={action}
        submitLabel="Queue research"
        pending={pending}
      >
        <input type="hidden" name="domain" value={domain} />
        <input type="hidden" name="reason" value="operations" />
        <p className="text-sm text-ink-muted">
          This queues a forced refresh through the normal worker.
        </p>
        <label className="grid gap-2 text-sm">
          <span>Optional note</span>
          <Textarea name="note" maxLength={500} />
        </label>
        {state.message ? (
          <p className="text-sm" role="status">
            {state.message}
          </p>
        ) : null}
      </ActionDialog>
    </div>
  );
}
