"use client";

import { logoutAction } from "@/actions/auth";
import { Avatar } from "@/components/ui/Avatar";
import { SignOutIcon } from "@/components/ui/Icons";
import { formatDateTime, humanize } from "@/lib/format";
import type { AdminMe } from "@/lib/types";

export function AccountCard({ admin }: { admin: AdminMe }) {
  return (
    <div className="flex items-center gap-2.5 rounded-nest bg-ink/5 p-2.5">
      <Avatar name={admin.email} size="sm" />
      <div
        className="min-w-0 flex-1"
        title={`Session ends ${formatDateTime(admin.session_expires_at, "UTC")}`}
      >
        <p className="truncate text-xs font-sans-semibold text-ink">{admin.email}</p>
        <p className="text-xs text-ink-faint">{humanize(admin.role)}</p>
      </div>
      <form action={logoutAction}>
        <button
          type="submit"
          aria-label="Sign out"
          title="Sign out"
          className="grid h-8 w-8 place-items-center rounded-full text-ink-muted transition duration-fast hover:bg-ink/10 hover:text-ink"
        >
          <SignOutIcon />
        </button>
      </form>
    </div>
  );
}
