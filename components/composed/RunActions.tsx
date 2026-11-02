"use client";

import { useActionState, useState } from "react";

import { ActionDialog } from "@/components/composed/ActionDialog";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { cancelRunAction, retryRunAction } from "@/lib/actions/runs";

export function RunActions({
  runId,
  canRetry,
  canCancel,
}: {
  runId: string;
  canRetry: boolean;
  canCancel: boolean;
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
    <div className="mt-5">
      {canRetry ? <Button onClick={() => setOpen("retry")}>Retry run</Button> : null}
      {canCancel ? (
        <Button className="ml-2" variant="quiet" onClick={() => setOpen("cancel")}>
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
        <label className="grid gap-2 text-sm">
          <span>Optional note</span>
          <Textarea name="note" maxLength={500} />
        </label>
        {state.message ? (
          <div className="rounded-nest bg-surface-raised p-3 text-sm" role="status">
            <p>{state.message}</p>
            {state.runId ? (
              <Button className="mt-3" size="sm" variant="quiet" href={`/runs/${state.runId}`}>
                Open retry
              </Button>
            ) : null}
          </div>
        ) : null}
      </ActionDialog>
      <ActionDialog
        open={open === "cancel"}
        onClose={() => setOpen(null)}
        title="Cancel active run"
        action={cancelAction}
        submitLabel="Cancel run"
        pending={cancelPending}
      >
        <input type="hidden" name="runId" value={runId} />
        <input type="hidden" name="reason" value="operations" />
        <p className="text-sm text-ink-muted">
          Type the user&apos;s complete email to cancel this active run. The worker is stopped best
          effort.
        </p>
        <label className="grid gap-2 text-sm">
          <span>User email confirmation</span>
          <Input name="confirm" type="email" required autoComplete="off" />
        </label>
        <label className="grid gap-2 text-sm">
          <span>Optional note</span>
          <Textarea name="note" maxLength={500} />
        </label>
        {cancelState.message ? (
          <div className="rounded-nest bg-surface-raised p-3 text-sm" role="status">
            {cancelState.message}
          </div>
        ) : null}
      </ActionDialog>
    </div>
  );
}
