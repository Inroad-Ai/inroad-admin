import Link from "next/link";
import type { ReactNode } from "react";

import type { AdminMe } from "@/lib/types";
import { logoutAction } from "@/actions/auth";
import { AdminNavigation } from "@/components/composed/AdminNavigation";
import { ThemeControl } from "@/components/composed/ThemeControl";
import { Button } from "@/components/ui/Button";

export function AdminShell({ admin, children }: { admin: AdminMe; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-paper md:grid md:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="hidden min-h-screen border-r border-line bg-surface p-5 md:sticky md:top-0 md:h-screen md:flex md:flex-col">
        <Link
          href="/overview"
          className="group flex items-center gap-3 rounded-nest px-2 py-2 focus-visible:outline-none"
        >
          <span className="grid h-9 w-9 place-items-center rounded-nest bg-signal-amber text-lg font-bold text-on-amber shadow-amber transition group-hover:scale-105">
            I
          </span>
          <span>
            <span className="block text-base font-semibold tracking-heading">Inroad</span>
            <span className="block font-mono text-xs uppercase tracking-utility text-signal-amber">
              Admin console
            </span>
          </span>
        </Link>
        <AdminNavigation permissions={admin.permissions} />
        <div className="mt-auto rounded-card border border-line bg-surface-raised p-4 shadow-nest">
          <div className="flex items-center gap-2 text-sm font-medium">
            <span className="h-2 w-2 rounded-full bg-success" />
            Admin API connected
          </div>
          <p className="mt-2 text-xs leading-relaxed text-ink-muted">
            Access is audited. Keep customer data inside approved support workflows.
          </p>
          <div className="mt-4 border-t border-line pt-3">
            <p className="truncate text-sm font-medium">{admin.email}</p>
            <p className="mt-1 font-mono text-xs uppercase tracking-utility text-ink-faint">
              {admin.role}
            </p>
            <form action={logoutAction} className="mt-3">
              <Button
                className="w-full bg-transparent px-3 py-2 text-sm text-ink-muted hover:bg-paper hover:text-ink"
                type="submit"
              >
                Sign out
              </Button>
            </form>
          </div>
        </div>
      </aside>
      <main className="min-w-0">
        <header className="flex items-center justify-between border-b border-line bg-paper px-5 py-4 md:px-8">
          <Link href="/overview" className="flex items-center gap-2 md:hidden">
            <span className="grid h-8 w-8 place-items-center rounded-nest bg-signal-amber font-bold text-on-amber">
              I
            </span>
            <span className="font-semibold">Inroad Admin</span>
          </Link>
          <div className="hidden md:block">
            <p className="font-mono text-xs uppercase tracking-utility text-ink-faint">
              Secure operations workspace
            </p>
          </div>
          <div className="flex items-center gap-3">
            <ThemeControl compact />
            <span className="inline-flex rounded-full bg-signal-amber-subtle px-3 py-1 font-mono text-xs uppercase tracking-utility text-signal-amber">
              {process.env.INROAD_ADMIN_ENV_LABEL}
            </span>
            <div className="text-right sm:hidden">
              <p className="max-w-32 truncate text-sm font-medium">{admin.email}</p>
              <form action={logoutAction}>
                <Button
                  className="mt-1 bg-transparent px-0 py-0 text-xs text-ink-muted underline hover:bg-transparent hover:text-ink"
                  type="submit"
                >
                  Sign out
                </Button>
              </form>
            </div>
          </div>
        </header>
        <div className="border-b border-line bg-surface px-5 py-2 md:hidden">
          <AdminNavigation permissions={admin.permissions} compact />
        </div>
        <div className="p-5 md:p-8">{children}</div>
      </main>
    </div>
  );
}
