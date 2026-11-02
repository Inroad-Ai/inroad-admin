"use client";

import { useActionState, useState } from "react";

import { ActionDialog } from "@/components/composed/ActionDialog";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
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
    <div className="flex flex-wrap gap-2">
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
      >
        <input type="hidden" name="sourceId" value={sourceId} />
        <input type="hidden" name="action" value={dialog ?? ""} />
        <input type="hidden" name="reason" value="operations" />
        {dialog === "pause" ? (
          <label className="grid gap-2 text-sm">
            <span>
              Type this source key to confirm: <code>{sourceKey}</code>
            </span>
            <Input name="confirm" required autoComplete="off" />
          </label>
        ) : null}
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
