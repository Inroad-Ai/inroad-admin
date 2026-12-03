"use client";

import { useActionState, useState } from "react";

import { ActionDialog, ActionResult, NoteField } from "@/components/composed/ActionDialog";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { sourceOperationAction, type OperationState } from "@/lib/actions/operations";

const INITIAL: OperationState = { ok: false, code: "idle", message: "" };

export function SourceActions({
  sourceId,
  sourceKey,
  paused,
  canPause,
  canResume,
  canScan,
}: {
  sourceId: string;
  sourceKey: string;
  paused: boolean;
  canPause: boolean;
  canResume: boolean;
  canScan: boolean;
}) {
  const [dialog, setDialog] = useState<"pause" | "resume" | "scan" | null>(null);
  const [state, action, pending] = useActionState(sourceOperationAction, INITIAL);
  if (!canPause && !canResume && !canScan) return null;
  return (
    <div className="flex justify-end gap-2">
      {!paused && canPause ? (
        <Button size="sm" variant="quiet" onClick={() => setDialog("pause")}>
          Pause
        </Button>
      ) : null}
      {paused && canResume ? (
        <Button size="sm" variant="quiet" onClick={() => setDialog("resume")}>
          Resume
        </Button>
      ) : null}
      {!paused && canScan ? (
        <Button size="sm" variant="quiet" onClick={() => setDialog("scan")}>
          Scan
        </Button>
      ) : null}
      <ActionDialog
        open={dialog !== null}
        onClose={() => setDialog(null)}
        title={
          dialog === "pause"
            ? "Pause source"
            : dialog === "resume"
              ? "Resume source"
              : "Scan source"
        }
        action={action}
        submitLabel={
          dialog === "pause" ? "Pause source" : dialog === "resume" ? "Resume source" : "Queue scan"
        }
        pending={pending}
        danger={dialog === "pause"}
      >
        <input type="hidden" name="sourceId" value={sourceId} />
        <input type="hidden" name="action" value={dialog ?? ""} />
        <input type="hidden" name="reason" value="operations" />
        {dialog === "pause" ? (
          <Field
            label="Type the source key to confirm"
            hint={<code className="break-all font-mono">{sourceKey}</code>}
          >
            <Input dense name="confirm" required autoComplete="off" />
          </Field>
        ) : null}
        <NoteField />
        <ActionResult {...state} />
      </ActionDialog>
    </div>
  );
}
