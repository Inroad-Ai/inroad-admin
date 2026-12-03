"use client";

import { useActionState, useState, type ReactNode } from "react";

import {
  ActionDialog,
  ActionResult,
  NoteField,
  ReasonField,
} from "@/components/composed/ActionDialog";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { PlusIcon } from "@/components/ui/Icons";
import { Input } from "@/components/ui/Input";
import { Panel } from "@/components/ui/Panel";
import { Select } from "@/components/ui/Select";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CellStack, Table, Td, Th, Tr } from "@/components/ui/Table";
import { Timestamp } from "@/components/ui/Timestamp";
import { inviteAdminAction, updateAdminAction, type AdminActionState } from "@/lib/actions/admins";
import { humanize } from "@/lib/format";
import type { AdminItem } from "@/lib/types";

const INITIAL: AdminActionState = { ok: false, code: "idle", message: "" };
const ROLES = ["viewer", "support", "operator", "owner"] as const;
const REASONS = [
  ["operations", "Operations"],
  ["security_incident", "Security incident"],
  ["support_request", "Support request"],
] as const;

function RoleField({ defaultValue }: { defaultValue: string }) {
  return (
    <Field label="Role">
      <Select dense name="role" defaultValue={defaultValue}>
        {ROLES.map((role) => (
          <option key={role} value={role}>
            {humanize(role)}
          </option>
        ))}
      </Select>
    </Field>
  );
}

function AddAdmin() {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(inviteAdminAction, INITIAL);
  return (
    <>
      <Button size="sm" icon={<PlusIcon />} onClick={() => setOpen(true)}>
        Add administrator
      </Button>
      <ActionDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Add administrator"
        action={action}
        submitLabel="Add administrator"
        pending={pending}
      >
        <p className="text-sm text-ink-muted">
          Approves a Google account for this console. It does not create a product user or send an
          email.
        </p>
        <Field label="Google email">
          <Input dense name="email" type="email" required autoComplete="off" />
        </Field>
        <Field label="Name (optional)">
          <Input dense name="name" maxLength={200} autoComplete="off" />
        </Field>
        <RoleField defaultValue="viewer" />
        <ReasonField reasons={REASONS} defaultValue="operations" />
        <NoteField />
        <ActionResult {...state} />
      </ActionDialog>
    </>
  );
}

function ChangeAccess({ admin }: { admin: AdminItem }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(updateAdminAction, INITIAL);
  return (
    <>
      <Button
        variant="quiet"
        size="sm"
        aria-label={`Change access for ${admin.email}`}
        onClick={() => setOpen(true)}
      >
        Change access
      </Button>
      <ActionDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Change access"
        action={action}
        submitLabel="Save and revoke sessions"
        pending={pending}
      >
        <input type="hidden" name="adminId" value={admin.id} />
        <p className="text-left text-sm text-ink-muted">
          <span className="font-sans-semibold text-ink">{admin.email}</span> will be signed out
          everywhere.
        </p>
        <RoleField defaultValue={admin.role} />
        <Field label="Status">
          <Select dense name="status" defaultValue={admin.status}>
            <option value="active">Active</option>
            <option value="disabled">Disabled</option>
          </Select>
        </Field>
        <ReasonField reasons={REASONS} defaultValue="operations" />
        <NoteField />
        <ActionResult {...state} />
      </ActionDialog>
    </>
  );
}

export function AdminManagement({ admins, pager }: { admins: AdminItem[]; pager: ReactNode }) {
  return (
    <Panel
      flush
      title="Console access"
      description="Changing a role or status signs that person out everywhere."
      meta={<AddAdmin />}
    >
      <Table
        caption="Administrators"
        head={
          <>
            <Th>Administrator</Th>
            <Th>Role</Th>
            <Th>Status</Th>
            <Th align="right">Last sign-in</Th>
            <Th align="right">
              <span className="sr-only">Actions</span>
            </Th>
          </>
        }
      >
        {admins.map((admin) => (
          <Tr key={admin.id}>
            <Td>
              <span className="flex min-w-0 items-center gap-3">
                <Avatar name={admin.name || admin.email} size="sm" />
                <CellStack
                  title={<span className="font-sans-semibold">{admin.name}</span>}
                  detail={admin.email}
                />
              </span>
            </Td>
            <Td>
              <Badge tone={admin.role === "owner" ? "amber" : "neutral"}>
                {humanize(admin.role)}
              </Badge>
            </Td>
            <Td>
              <StatusBadge status={admin.status} />
            </Td>
            <Td align="right" muted>
              {admin.last_login_at ? <Timestamp value={admin.last_login_at} /> : "Never"}
            </Td>
            <Td align="right">
              <ChangeAccess admin={admin} />
            </Td>
          </Tr>
        ))}
      </Table>
      {pager}
    </Panel>
  );
}
