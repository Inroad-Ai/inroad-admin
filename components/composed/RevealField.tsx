"use client";

import { useActionState, useState } from "react";

import { revealUserFieldAction } from "@/lib/actions/users";
import { ActionDialog } from "@/components/composed/ActionDialog";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";

type Field = "email" | "phone" | "resume" | "outreach_body";
type OutreachDraft = { id: string; subject: string | null };

const reasons = [
  ["support_request", "Support request"],
  ["bug_investigation", "Bug investigation"],
  ["abuse_or_fraud", "Abuse or fraud"],
  ["data_request", "Data request"],
  ["operations", "Operations"],
  ["security_incident", "Security incident"],
] as const;

export function RevealField({ userId, outreach }: { userId: string; outreach: OutreachDraft[] }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(revealUserFieldAction, {
    ok: false,
    code: "idle",
    message: "",
  });
  const [field, setField] = useState<Field>("email");
  return (
    <div className="mt-5">
      <Button type="button" onClick={() => setOpen(true)}>
        Reveal private data
      </Button>
      <p className="mt-2 text-xs text-ink-faint">Every reveal is recorded in the audit log.</p>
      <ActionDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Reveal private data"
        action={action}
        submitLabel={`Reveal ${field.replace("_", " ")}`}
        pending={pending}
      >
        <input name="userId" type="hidden" value={userId} />
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm text-ink-muted" htmlFor="reveal-field">
            Field
            <Select
              id="reveal-field"
              name="field"
              value={field}
              onChange={(event) => setField(event.target.value as Field)}
            >
              <option value="email">Email</option>
              <option value="phone">Phone</option>
              <option value="resume">Resume</option>
              {outreach.length ? <option value="outreach_body">Outreach body</option> : null}
            </Select>
          </label>
          <label className="grid gap-1 text-sm text-ink-muted" htmlFor="reveal-reason">
            Required reason
            <Select id="reveal-reason" name="reason" defaultValue="support_request">
              {reasons.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </label>
        </div>
        {field === "outreach_body" ? (
          <label className="grid gap-1 text-sm text-ink-muted" htmlFor="reveal-outreach">
            Outreach draft ID
            <Input
              id="reveal-outreach"
              name="itemId"
              list="user-outreach-drafts"
              placeholder="Select or paste a draft ID"
              required
            />
            <datalist id="user-outreach-drafts">
              {outreach.map((draft) => (
                <option key={draft.id} value={draft.id} label={draft.subject || "Untitled draft"} />
              ))}
            </datalist>
          </label>
        ) : null}
        {!outreach.length ? (
          <p className="text-xs text-ink-faint">
            Open the user&apos;s Outreach tab to reveal an outreach draft body.
          </p>
        ) : null}
        <label className="grid gap-1 text-sm text-ink-muted" htmlFor="reveal-note">
          Optional note
          <Textarea id="reveal-note" name="note" maxLength={500} />
        </label>
        {state.message ? (
          <p className={`text-sm ${state.ok ? "text-success" : "text-error"}`}>{state.message}</p>
        ) : null}
        {state.value ? (
          <output className="block max-h-64 overflow-auto whitespace-pre-wrap rounded-nest bg-paper p-3 font-mono text-xs text-ink">
            {state.value}
          </output>
        ) : null}
      </ActionDialog>
    </div>
  );
}
