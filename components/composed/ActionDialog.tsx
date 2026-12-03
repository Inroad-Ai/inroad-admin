"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";

// True once the open dialog has been submitted. A result belongs to that submit,
// so a reopened dialog, or another action sharing the state, starts clean.
const SubmittedSinceOpen = createContext(true);

/** Shared wrapper for every sensitive admin write. The caller owns its
 * validated Server Action and form fields; this component owns confirmation. */
export function ActionDialog({
  open,
  onClose,
  title,
  action,
  submitLabel,
  pending,
  danger = false,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  action: (formData: FormData) => void;
  submitLabel: string;
  pending: boolean;
  danger?: boolean;
  children: ReactNode;
}) {
  const [submitted, setSubmitted] = useState(false);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setSubmitted(false);
  }
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <form
        action={(formData) => {
          setSubmitted(true);
          action(formData);
        }}
        className="grid gap-4"
      >
        <SubmittedSinceOpen.Provider value={submitted}>{children}</SubmittedSinceOpen.Provider>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="text-xs text-ink-faint">Recorded in the audit log.</p>
          <div className="ml-auto flex gap-2">
            <Button type="button" size="sm" variant="ghost" onClick={onClose} disabled={pending}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              variant={danger ? "danger" : "primary"}
              loading={pending}
            >
              {submitLabel}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

export function NoteField() {
  return (
    <Field label="Note (optional)">
      <Textarea name="note" maxLength={500} className="min-h-20 text-sm" />
    </Field>
  );
}

export function ReasonField({
  reasons,
  defaultValue,
}: {
  reasons: readonly (readonly [value: string, label: string])[];
  defaultValue: string;
}) {
  return (
    <Field label="Reason">
      <Select dense name="reason" required defaultValue={defaultValue}>
        {reasons.map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>
    </Field>
  );
}

export function ActionResult({
  ok,
  message,
  children,
}: {
  ok: boolean;
  message: string;
  children?: ReactNode;
}) {
  const submitted = useContext(SubmittedSinceOpen);
  if (!message || !submitted) return null;
  return (
    <>
      <Notice boxed tone={ok ? "success" : "error"}>
        {message}
      </Notice>
      {children}
    </>
  );
}
