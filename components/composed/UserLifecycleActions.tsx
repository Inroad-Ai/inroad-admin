"use client";

import { useActionState, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import {
  ActionDialog,
  ActionResult,
  NoteField,
  ReasonField,
} from "@/components/composed/ActionDialog";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import {
  BanIcon,
  CheckIcon,
  ChevronDownIcon,
  DownloadIcon,
  SignOutIcon,
  TrashIcon,
} from "@/components/ui/Icons";
import { Input } from "@/components/ui/Input";
import { Menu, type MenuItem } from "@/components/ui/Menu";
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
      <ReasonField reasons={REASONS} defaultValue="data_request" />
      <NoteField />
      {destructive ? (
        <Field label="Type the user's complete email to confirm">
          <Input dense name="confirm" type="email" required autoComplete="off" />
        </Field>
      ) : null}
    </>
  );
}

function Status({ state }: { state: JobActionState }) {
  if (!state.message) return null;
  return (
    <div className="grid gap-2">
      <ActionResult ok={state.ok} message={state.message} />
      {state.downloadUrl ? (
        <form action={state.downloadUrl} method="post">
          <Button size="sm" type="submit" icon={<DownloadIcon />}>
            Download once
          </Button>
        </form>
      ) : null}
    </div>
  );
}

type ActionKind = "export" | "delete" | "disable" | "enable" | "force-logout";

export function UserLifecycleActions({
  userId,
  canExport,
  canDelete,
  canDisable,
  canEnable,
  canForceLogout,
  disabled,
}: {
  userId: string;
  canExport: boolean;
  canDelete: boolean;
  canDisable: boolean;
  canEnable: boolean;
  canForceLogout: boolean;
  disabled: boolean;
}) {
  const router = useRouter();
  const [dialog, setDialog] = useState<ActionKind | null>(null);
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
    // Progress moves to the corner panel: its download is a form of its own,
    // which must not sit inside the dialog's form.
    setDialog(null);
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
    setDialog(null);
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

  const allowed: [boolean, ActionKind, ReactNode, string][] = [
    [canExport, "export", <DownloadIcon key="icon" />, "Export PDF report"],
    [canForceLogout, "force-logout", <SignOutIcon key="icon" />, "Force sign out"],
    [canDisable && !disabled, "disable", <BanIcon key="icon" />, "Disable account"],
    [canEnable && disabled, "enable", <CheckIcon key="icon" />, "Enable account"],
    [canDelete, "delete", <TrashIcon key="icon" />, "Delete account"],
  ];
  const items: MenuItem[] = allowed
    .filter(([permitted]) => permitted)
    .map(([, kind, icon, label]) => ({
      key: kind,
      label: (
        <span className={`flex items-center gap-2.5 ${kind === "delete" ? "text-error" : ""}`}>
          {icon}
          {label}
        </span>
      ),
      onSelect: () => setDialog(kind),
    }));
  if (!items.length) return null;

  const exportShown = exportStatus.message ? exportStatus : exportState;
  const deleteShown = deleteStatus.message ? deleteStatus : deleteState;
  const results = [exportShown, deleteShown, statusState, operationState].filter(
    (state) => state.message,
  );
  return (
    <>
      <Menu
        label="Manage user"
        size="md"
        trigger={
          <>
            Manage user <ChevronDownIcon open={false} />
          </>
        }
        items={items}
      />
      {dialog === null && results.length ? (
        <div className="fixed bottom-5 right-5 z-40 grid w-80 max-w-popover gap-2 rounded-card bg-surface p-3 shadow-pop">
          {results.map((state) => (
            <Status key={state.message} state={state} />
          ))}
        </div>
      ) : null}
      <ActionDialog
        open={dialog === "export"}
        onClose={() => setDialog(null)}
        title="Generate full customer report"
        action={exportAction}
        submitLabel="Generate PDF report"
        pending={exportPending}
      >
        <input type="hidden" name="userId" value={userId} />
        <p className="text-sm text-ink-muted">
          The report includes the complete safe customer record. It expires after one hour and can
          be downloaded once.
        </p>
        <Fields />
        <Status state={exportShown} />
      </ActionDialog>
      <ActionDialog
        open={dialog === "force-logout"}
        onClose={() => setDialog(null)}
        title="Force user logout"
        action={operationAction}
        submitLabel="Revoke sessions"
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
        danger={dialog === "disable"}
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
        danger
      >
        <input type="hidden" name="userId" value={userId} />
        <p className="text-sm text-ink-muted">
          Intelligence data is removed first. If that fails, the API account is retained.
        </p>
        <Fields destructive />
        <Status state={deleteShown} />
      </ActionDialog>
    </>
  );
}
