"use client";

import { useActionState, useState } from "react";

import { ActionDialog } from "@/components/composed/ActionDialog";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Timestamp } from "@/components/ui/Timestamp";
import { inviteAdminAction, updateAdminAction, type AdminActionState } from "@/lib/actions/admins";
import type { AdminItem } from "@/lib/types";

const INITIAL: AdminActionState = { ok: false, code: "idle", message: "" };
const ROLES = ["viewer", "support", "operator", "owner"] as const;

function ReasonFields() {
  return (
    <>
      <label className="grid gap-2 text-sm">
        <span>Reason</span>
        <Select name="reason" defaultValue="operations" required>
          <option value="operations">Operations</option>
          <option value="security_incident">Security incident</option>
          <option value="support_request">Support request</option>
        </Select>
      </label>
      <label className="grid gap-2 text-sm">
        <span>Optional note</span>
        <Textarea name="note" maxLength={500} />
      </label>
    </>
  );
}

function Result({ state }: { state: AdminActionState }) {
  return state.message ? (
    <p className="rounded-nest bg-surface-raised p-3 text-sm" role="status">
      {state.message}
    </p>
  ) : null;
}

function InviteAdmin() {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(inviteAdminAction, INITIAL);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Approve admin</Button>
      <ActionDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Approve a Google account"
        action={action}
        submitLabel="Add administrator"
        pending={pending}
      >
        <p className="text-sm text-ink-muted">
          This pre-provisions admin access. It does not create a product user or send email.
        </p>
        <label className="grid gap-2 text-sm">
          <span>Google email</span>
          <Input name="email" type="email" required />
        </label>
        <label className="grid gap-2 text-sm">
          <span>Name (optional)</span>
          <Input name="name" maxLength={200} />
        </label>
        <label className="grid gap-2 text-sm">
          <span>Role</span>
          <Select name="role" defaultValue="viewer">
            {ROLES.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </Select>
        </label>
        <ReasonFields />
        <Result state={state} />
      </ActionDialog>
    </>
  );
}

function AdminRow({ admin }: { admin: AdminItem }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(updateAdminAction, INITIAL);
  return (
    <Card as="li" className="grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
      <div>
        <p className="font-medium">{admin.name}</p>
        <p className="text-sm text-ink-muted">{admin.email}</p>
        <p className="mt-2 text-sm">
          {admin.role} · {admin.status} · Last activity:{" "}
          {admin.last_login_at ? <Timestamp value={admin.last_login_at} /> : "never"}
        </p>
      </div>
      <Button variant="quiet" size="sm" onClick={() => setOpen(true)}>
        Change access
      </Button>
      <ActionDialog
        open={open}
        onClose={() => setOpen(false)}
        title={`Change ${admin.email}`}
        action={action}
        submitLabel="Save and revoke sessions"
        pending={pending}
      >
        <input type="hidden" name="adminId" value={admin.id} />
        <label className="grid gap-2 text-sm">
          <span>Role</span>
          <Select name="role" defaultValue={admin.role}>
            {ROLES.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </Select>
        </label>
        <label className="grid gap-2 text-sm">
          <span>Status</span>
          <Select name="status" defaultValue={admin.status}>
            <option value="active">active</option>
            <option value="disabled">disabled</option>
          </Select>
        </label>
        <ReasonFields />
        <Result state={state} />
      </ActionDialog>
    </Card>
  );
}

export function AdminManagement({ admins }: { admins: AdminItem[] }) {
  return (
    <>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-2xl text-sm text-ink-muted">
          Admin identities are separate from product users. Role or status changes revoke every
          session immediately.
        </p>
        <InviteAdmin />
      </div>
      <ul className="mt-6 grid gap-4">
        {admins.map((admin) => (
          <AdminRow key={admin.id} admin={admin} />
        ))}
      </ul>
    </>
  );
}
