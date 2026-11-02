"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { ActionDialog } from "@/components/composed/ActionDialog";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import {
  deleteUserAction,
  exportUserAction,
  pollDeletionAction,
  pollExportAction,
  setUserDisabledAction,
  type JobActionState,
} from "@/lib/actions/lifecycle";
import { userOperationAction, type UserOperationState } from "@/lib/actions/users";

const INITIAL: JobActionState = { ok: false, code: "idle", message: "" };
const OPERATION_INITIAL: UserOperationState = { ok: false, code: "idle", message: "" };
const REASONS = [
  ["data_request", "Data request"],
  ["support_request", "Support request"],
  ["bug_investigation", "Bug investigation"],
  ["abuse_or_fraud", "Abuse or fraud"],
  ["operations", "Operations"],
  ["security_incident", "Security incident"],
] as const;

function Fields({ destructive = false }: { destructive?: boolean }) {
  return (
    <>
      <label className="grid gap-2 text-sm">
        <span>Reason</span>
        <Select name="reason" required defaultValue="data_request">
          {REASONS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </label>
      <label className="grid gap-2 text-sm">
        <span>Optional note</span>
        <Textarea name="note" maxLength={500} />
      </label>
      {destructive ? (
        <label className="grid gap-2 text-sm">
          <span>Type the user&apos;s complete email to confirm</span>
          <Input name="confirm" type="email" required autoComplete="off" />
          <span className="text-xs text-ink-muted">Reveal the email first if it is masked.</span>
        </label>
      ) : null}
    </>
  );
}

function Status({ state }: { state: JobActionState }) {
  if (!state.message) return null;
  return (
    <div className="rounded-nest bg-surface-raised p-3 text-sm" role="status">
      <p>{state.message}</p>
      {state.downloadUrl ? (
        <Button className="mt-3" size="sm" href={state.downloadUrl}>
          Download once
        </Button>
      ) : null}
    </div>
  );
}

export function UserLifecycleActions({
  userId,
  canExport,
  canDelete,
  canDisable,
  canEnable,
  canForceLogout,
  canMarkVerified,
  canRebuildFeed,
  disabled,
}: {
  userId: string;
  canExport: boolean;
  canDelete: boolean;
  canDisable: boolean;
  canEnable: boolean;
  canForceLogout: boolean;
  canMarkVerified: boolean;
  canRebuildFeed: boolean;
  disabled: boolean;
}) {
  const router = useRouter();
  const [dialog, setDialog] = useState<
    | "export"
    | "delete"
    | "disable"
    | "enable"
    | "force-logout"
    | "mark-verified"
    | "rebuild-feed"
    | null
  >(null);
  const [exportState, exportAction, exportPending] = useActionState(exportUserAction, INITIAL);
  const [deleteState, deleteAction, deletePending] = useActionState(deleteUserAction, INITIAL);
  const [statusState, statusAction, statusPending] = useActionState(setUserDisabledAction, INITIAL);
  const [operationState, operationAction, operationPending] = useActionState(
    userOperationAction,
    OPERATION_INITIAL,
  );
  const [exportStatus, setExportStatus] = useState<JobActionState>(INITIAL);
  const [deleteStatus, setDeleteStatus] = useState<JobActionState>(INITIAL);

  useEffect(() => {
    if (!exportState.jobId) return;
    setExportStatus(exportState);
    if (!["pending", "running"].includes(exportState.status || "")) return;
    const timer = window.setInterval(async () => {
      const next = await pollExportAction(exportState.jobId!);
      setExportStatus(next);
      if (!["pending", "running"].includes(next.status || "")) window.clearInterval(timer);
    }, 1500);
    return () => window.clearInterval(timer);
  }, [exportState]);

  useEffect(() => {
    if (!deleteState.jobId) return;
    setDeleteStatus(deleteState);
    if (!["pending", "running"].includes(deleteState.status || "")) return;
    const timer = window.setInterval(async () => {
      const next = await pollDeletionAction(deleteState.jobId!);
      setDeleteStatus(next);
      if (!["pending", "running"].includes(next.status || "")) window.clearInterval(timer);
    }, 1500);
    return () => window.clearInterval(timer);
  }, [deleteState]);

  useEffect(() => {
    if (statusState.ok && statusState.code.startsWith("user_")) {
      setDialog(null);
      router.refresh();
    }
  }, [router, statusState]);

  useEffect(() => {
    if (operationState.ok) {
      setDialog(null);
      router.refresh();
    }
  }, [operationState, router]);

  if (
    !canExport &&
    !canDelete &&
    !canDisable &&
    !canEnable &&
    !canForceLogout &&
    !canMarkVerified &&
    !canRebuildFeed
  )
    return null;
  return (
    <div className="mt-5 flex flex-wrap items-start gap-3">
      {canExport ? (
        <Button size="sm" variant="quiet" onClick={() => setDialog("export")}>
          Export data
        </Button>
      ) : null}
      {canDelete ? (
        <Button size="sm" variant="quiet" onClick={() => setDialog("delete")}>
          Delete user
        </Button>
      ) : null}
      {!disabled && canDisable ? (
        <Button size="sm" variant="quiet" onClick={() => setDialog("disable")}>
          Disable user
        </Button>
      ) : null}
      {disabled && canEnable ? (
        <Button size="sm" variant="quiet" onClick={() => setDialog("enable")}>
          Enable user
        </Button>
      ) : null}
      {canForceLogout ? (
        <Button size="sm" variant="quiet" onClick={() => setDialog("force-logout")}>
          Force logout
        </Button>
      ) : null}
      {canMarkVerified ? (
        <Button size="sm" variant="quiet" onClick={() => setDialog("mark-verified")}>
          Mark verified
        </Button>
      ) : null}
      {canRebuildFeed ? (
        <Button size="sm" variant="quiet" onClick={() => setDialog("rebuild-feed")}>
          Rebuild feed
        </Button>
      ) : null}
      <div className="basis-full">
        <Status state={exportStatus.message ? exportStatus : exportState} />
        <Status state={deleteStatus.message ? deleteStatus : deleteState} />
        <Status state={statusState} />
        <Status state={operationState} />
      </div>
      <ActionDialog
        open={dialog === "export"}
        onClose={() => setDialog(null)}
        title="Export user data"
        action={exportAction}
        submitLabel="Queue export"
        pending={exportPending}
      >
        <input type="hidden" name="userId" value={userId} />
        <p className="text-sm text-ink-muted">
          The JSON file expires after one hour and can be downloaded once.
        </p>
        <Fields />
        <Status state={exportStatus.message ? exportStatus : exportState} />
      </ActionDialog>
      <ActionDialog
        open={dialog === "force-logout" || dialog === "mark-verified" || dialog === "rebuild-feed"}
        onClose={() => setDialog(null)}
        title={
          dialog === "force-logout"
            ? "Force user logout"
            : dialog === "mark-verified"
              ? "Mark user verified"
              : "Rebuild intelligence feed"
        }
        action={operationAction}
        submitLabel={
          dialog === "force-logout"
            ? "Revoke sessions"
            : dialog === "mark-verified"
              ? "Mark verified"
              : "Rebuild feed"
        }
        pending={operationPending}
      >
        <input type="hidden" name="userId" value={userId} />
        <input type="hidden" name="action" value={dialog ?? ""} />
        <Fields />
        <Status state={operationState} />
      </ActionDialog>
      <ActionDialog
        open={dialog === "disable" || dialog === "enable"}
        onClose={() => setDialog(null)}
        title={dialog === "disable" ? "Disable user" : "Enable user"}
        action={statusAction}
        submitLabel={dialog === "disable" ? "Disable and revoke sessions" : "Enable user"}
        pending={statusPending}
      >
        <input type="hidden" name="userId" value={userId} />
        <input type="hidden" name="action" value={dialog === "disable" ? "disable" : "enable"} />
        <Fields destructive={dialog === "disable"} />
        <Status state={statusState} />
      </ActionDialog>
      <ActionDialog
        open={dialog === "delete"}
        onClose={() => setDialog(null)}
        title="Permanently delete user"
        action={deleteAction}
        submitLabel="Queue deletion"
        pending={deletePending}
      >
        <input type="hidden" name="userId" value={userId} />
        <p className="text-sm text-ink-muted">
          Intelligence data is removed first. If that fails, the API account is retained.
        </p>
        <Fields destructive />
        <Status state={deleteStatus.message ? deleteStatus : deleteState} />
      </ActionDialog>
    </div>
  );
}
