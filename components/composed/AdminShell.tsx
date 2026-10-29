import Link from "next/link";
import type { ReactNode } from "react";

import type { AdminMe } from "@/lib/types";
import { logoutAction } from "@/actions/auth";
import { Button } from "@/components/ui/Button";

export function AdminShell({ admin, children }: { admin: AdminMe; children: ReactNode }) {
  return (
    <div className="min-h-screen md:grid md:grid-cols-[15rem_1fr]">
      <aside className="bg-surface p-6">
        <p className="font-mono text-sm uppercase tracking-utility text-signal-amber">
          Inroad Admin
        </p>
        <nav className="mt-10 grid gap-2 text-ink-muted">
          <Link href="/overview" className="text-ink">
            Overview
          </Link>
          <span>Users, runs, and operations unlock in Phase 1.</span>
        </nav>
      </aside>
      <main>
        <header className="flex items-center justify-between border-b border-ink/10 px-6 py-4">
          <div>
            <p className="text-sm text-ink-muted">{admin.email}</p>
            <p className="font-mono text-xs uppercase tracking-utility">{admin.role}</p>
          </div>
          <span className="rounded-full bg-signal-amber/15 px-3 py-1 font-mono text-xs uppercase text-signal-amber">
            {process.env.INROAD_ADMIN_ENV_LABEL}
          </span>
          <form action={logoutAction}>
            <Button
              className="ml-3 bg-transparent px-0 py-0 text-sm text-ink-muted underline hover:bg-transparent hover:text-ink"
              type="submit"
            >
              Sign out
            </Button>
          </form>
        </header>
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}
