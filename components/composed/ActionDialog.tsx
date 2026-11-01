"use client";

import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

/** Shared wrapper for every sensitive admin write. The caller owns its
 * validated Server Action and form fields; this component owns confirmation. */
export function ActionDialog({
  open,
  onClose,
  title,
  action,
  submitLabel,
  pending,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  action: (formData: FormData) => void;
  submitLabel: string;
  pending: boolean;
  children: ReactNode;
}) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <form action={action} className="grid gap-4">
        {children}
        <div className="flex justify-end gap-3">
          <Button type="button" variant="quiet" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" loading={pending}>
            {submitLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
