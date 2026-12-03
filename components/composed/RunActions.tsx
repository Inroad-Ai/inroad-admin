"use client";

import { useActionState, useState } from "react";

import { ActionDialog, ActionResult, NoteField } from "@/components/composed/ActionDialog";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { cancelRunAction, retryRunAction } from "@/lib/actions/runs";

export function RunActions({
  runId,
  canRetry,
  canCancel,
  className = "",
}: {
  runId: string;
  canRetry: boolean;
  canCancel: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState<"retry" | "cancel" | null>(null);
  const [state, action, pending] = useActionState(retryRunAction, {
    ok: false,
    code: "idle",
    message: "",
  });
  const [cancelState, cancelAction, cancelPending] = useActionState(cancelRunAction, {
    ok: false,
    code: "idle",
    message: "",
  });
  return (
    <div className={`flex gap-2 ${className}`}>
      {canRetry ? (
        <Button size="sm" onClick={() => setOpen("retry")}>
          Retry run
        </Button>
      ) : null}
      {canCancel ? (
        <Button size="sm" variant="danger" onClick={() => setOpen("cancel")}>
          Cancel run
        </Button>
      ) : null}
      <ActionDialog
        open={open === "retry"}
        onClose={() => setOpen(null)}
        title="Retry failed run"
        action={action}
        submitLabel="Queue retry"
        pending={pending}
      >
        <input type="hidden" name="runId" value={runId} />
        <input type="hidden" name="reason" value="operations" />
        <p className="text-sm text-ink-muted">
          A new run will be created and linked to this failed run in the audit log.
        </p>
        <NoteField />
        <ActionResult ok={state.ok} message={state.message}>
          {state.runId ? (
            <Button size="sm" variant="quiet" href={`/runs/${state.runId}`}>
              Open the new run
            </Button>
          ) : null}
        </ActionResult>
      </ActionDialog>
      <ActionDialog
        open={open === "cancel"}
        onClose={() => setOpen(null)}
        title="Cancel active run"
        action={cancelAction}
        submitLabel="Cancel run"
        pending={cancelPending}
        danger
      >
        <input type="hidden" name="runId" value={runId} />
        <input type="hidden" name="reason" value="operations" />
        <p className="text-sm text-ink-muted">
          Type the user&apos;s complete email to cancel this active run. The worker is stopped best
          effort.
        </p>
        <Field label="User email">
          <Input dense name="confirm" type="email" required autoComplete="off" />
        </Field>
        <NoteField />
        <ActionResult ok={cancelState.ok} message={cancelState.message} />
      </ActionDialog>
    </div>
  );
}
