"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import type { AdminPermission } from "@/lib/permissions";

import { findLocation, visibleSections } from "./nav";

export function SidebarNav({
  permissions,
  onNavigate,
}: {
  permissions: readonly AdminPermission[];
  onNavigate?: () => void;
}) {
  const activeHref = findLocation(usePathname())?.item.href;
  return (
    <nav aria-label="Admin navigation" className="flex flex-col gap-5">
      {visibleSections(permissions).map((section) => (
        <div key={section.label} role="group" aria-label={section.label}>
          <p aria-hidden className="utility-label px-3 pb-2 text-2xs text-ink-faint">
            {section.label}
          </p>
          <ul className="flex flex-col gap-0.5">
            {section.items.map(({ href, label, icon: Icon }) => {
              const active = href === activeHref;
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={`relative flex h-9 items-center gap-3 rounded-nest px-3 text-sm font-sans-semibold transition duration-fast ease-standard ${
                      active
                        ? "bg-surface text-ink shadow-card before:absolute before:inset-y-2 before:-left-3 before:w-1 before:rounded-r-full before:bg-signal-amber"
                        : "text-ink-muted hover:bg-ink/5 hover:text-ink"
                    }`}
                  >
                    <Icon />
                    <span className="truncate">{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
