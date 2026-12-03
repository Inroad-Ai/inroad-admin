"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";

import { ThemeControl } from "@/components/composed/ThemeControl";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Drawer } from "@/components/ui/Drawer";
import { IconButton } from "@/components/ui/IconButton";
import { ChevronIcon, CloseIcon, MenuIcon, SearchIcon } from "@/components/ui/Icons";
import type { AdminMe } from "@/lib/types";

import { AccountCard } from "./AccountCard";
import { CommandPalette } from "./CommandPalette";
import { findLocation } from "./nav";
import { ShellBrand } from "./ShellBrand";
import { SidebarNav } from "./SidebarNav";

// Production is the one environment an operator must never mistake.
const ENV_TONE: Record<string, BadgeTone> = {
  production: "rose",
  staging: "warning",
  local: "teal",
};

export function ShellFrame({
  admin,
  envLabel,
  children,
}: {
  admin: AdminMe;
  envLabel: string;
  children: ReactNode;
}) {
  const location = findLocation(usePathname());
  const [navOpen, setNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const closeNav = useCallback(() => setNavOpen(false), []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-signal-amber px-4 py-2 text-sm font-sans-bold text-on-amber focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <div className="flex min-h-screen">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-line bg-paper lg:flex">
          <div className="flex h-16 shrink-0 items-center px-5">
            <ShellBrand />
          </div>
          <div className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4">
            <SidebarNav permissions={admin.permissions} />
          </div>
          <div className="px-3 pb-4">
            <p className="px-1 pb-3 text-xs text-ink-faint">
              All access is recorded in the audit log.
            </p>
            <AccountCard admin={admin} />
          </div>
        </aside>

        <Drawer open={navOpen} onClose={closeNav} label="Admin navigation">
          <div className="flex h-full flex-col">
            <div className="flex h-16 shrink-0 items-center justify-between px-4">
              <ShellBrand onNavigate={closeNav} />
              <IconButton label="Close navigation" onClick={closeNav}>
                <CloseIcon />
              </IconButton>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-4">
              <SidebarNav permissions={admin.permissions} onNavigate={closeNav} />
            </div>
            <div className="px-3 pb-4">
              <AccountCard admin={admin} />
            </div>
          </div>
        </Drawer>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-line bg-paper/90 px-page backdrop-blur">
            <IconButton
              label="Open navigation"
              onClick={() => setNavOpen(true)}
              className="lg:hidden"
            >
              <MenuIcon />
            </IconButton>
            <p className="flex min-w-0 flex-1 items-center gap-2 text-sm font-sans-semibold">
              {location ? (
                <>
                  <span className="hidden text-ink-muted sm:inline">{location.section}</span>
                  <span aria-hidden className="hidden text-ink-faint sm:inline">
                    <ChevronIcon isFlipped />
                  </span>
                  <span className="truncate text-ink">{location.item.label}</span>
                </>
              ) : null}
            </p>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                aria-label="Search and jump to"
                className="inline-flex h-10 w-10 items-center justify-center gap-2 rounded-full border border-ink/15 bg-ink/5 text-sm text-ink-muted transition-colors duration-fast hover:bg-ink/10 hover:text-ink md:w-60 md:justify-start md:px-4"
              >
                <SearchIcon />
                <span className="hidden flex-1 text-left md:inline">Search or jump to</span>
                <kbd className="hidden rounded-sm bg-ink/10 px-1.5 py-0.5 font-mono text-2xs md:inline">
                  Ctrl K
                </kbd>
              </button>
              <ThemeControl />
              <span className="inline-flex">
                <Badge tone={ENV_TONE[envLabel] ?? "neutral"} dot>
                  {envLabel}
                </Badge>
              </span>
            </div>
          </header>
          <main id="main" className="flex-1">
            <div className="mx-auto w-full max-w-screen-2xl px-page pb-16 pt-8">{children}</div>
          </main>
        </div>
      </div>
      {paletteOpen ? (
        <CommandPalette permissions={admin.permissions} onClose={closePalette} />
      ) : null}
    </>
  );
}
