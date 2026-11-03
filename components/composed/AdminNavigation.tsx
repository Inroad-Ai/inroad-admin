"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import type { AdminPermission } from "@/lib/permissions";
import { can } from "@/lib/permissions";

const navigation = [
  { href: "/overview", label: "Overview", icon: GridIcon, permission: "stats.read" },
  { href: "/users", label: "Users", icon: UsersIcon, permission: "users.read" },
  { href: "/runs", label: "Runs", icon: ActivityIcon, permission: "runs.read" },
  { href: "/failures", label: "Failures", icon: AlertIcon, permission: "runs.read" },
  { href: "/companies", label: "Companies", icon: GridIcon, permission: "companies.read" },
  { href: "/sourcing", label: "Sourcing", icon: ActivityIcon, permission: "sourcing.read" },
  { href: "/intelligence", label: "Intelligence", icon: UsersIcon, permission: "intel.read" },
  { href: "/health", label: "System health", icon: AlertIcon, permission: "health.read" },
  { href: "/llm", label: "LLM usage", icon: ActivityIcon, permission: "stats.read" },
  { href: "/audit", label: "Audit log", icon: AuditIcon, permission: "audit.read_own" },
  { href: "/admins", label: "Administrators", icon: UsersIcon, permission: "admins.manage" },
] as const;

export function AdminNavigation({
  permissions,
  compact = false,
}: {
  permissions: readonly AdminPermission[];
  compact?: boolean;
}) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin navigation" className={compact ? "" : "mt-10"}>
      {compact ? null : (
        <p className="px-3 font-mono text-xs uppercase tracking-utility text-ink-faint">
          Workspace
        </p>
      )}
      <div className={compact ? "flex gap-1 overflow-x-auto" : "mt-3 grid gap-1"}>
        {navigation
          .filter((item) => can(permissions, item.permission))
          .map(({ href, label, icon: Icon }) => {
            const active =
              pathname === href || (href !== "/overview" && pathname.startsWith(`${href}/`));
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`group flex shrink-0 items-center gap-3 rounded-nest px-3 py-2.5 text-sm font-medium transition ${active ? "bg-signal-amber-subtle text-signal-amber shadow-nest" : "text-ink-muted hover:bg-surface-raised hover:text-ink"}`}
              >
                {compact ? null : <Icon active={active} />}
                <span>{label}</span>
                {active ? (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-signal-amber" />
                ) : null}
              </Link>
            );
          })}
      </div>
    </nav>
  );
}

function IconFrame({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <span className={active ? "text-signal-amber" : "text-ink-faint group-hover:text-ink-muted"}>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="h-4 w-4"
      >
        {children}
      </svg>
    </span>
  );
}

function GridIcon({ active }: { active: boolean }) {
  return (
    <IconFrame active={active}>
      <rect x="4" y="4" width="6" height="6" rx="1" />
      <rect x="14" y="4" width="6" height="6" rx="1" />
      <rect x="4" y="14" width="6" height="6" rx="1" />
      <rect x="14" y="14" width="6" height="6" rx="1" />
    </IconFrame>
  );
}

function UsersIcon({ active }: { active: boolean }) {
  return (
    <IconFrame active={active}>
      <path d="M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20" />
      <circle cx="9.5" cy="7" r="3" />
      <path d="M17 11a3 3 0 0 0 0-5.8M21 20v-1.5a4 4 0 0 0-2.3-3.6" />
    </IconFrame>
  );
}

function ActivityIcon({ active }: { active: boolean }) {
  return (
    <IconFrame active={active}>
      <path d="M4 12h3l2-6 4 12 2-6h5" />
    </IconFrame>
  );
}

function AlertIcon({ active }: { active: boolean }) {
  return (
    <IconFrame active={active}>
      <path d="M10.3 4.3 2.8 18a2 2 0 0 0 1.8 3h14.8a2 2 0 0 0 1.8-3L13.7 4.3a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4M12 17h.01" />
    </IconFrame>
  );
}

function AuditIcon({ active }: { active: boolean }) {
  return (
    <IconFrame active={active}>
      <path d="M6 3h9l4 4v14H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
      <path d="M14 3v5h5M8 13h8M8 17h6" />
    </IconFrame>
  );
}
