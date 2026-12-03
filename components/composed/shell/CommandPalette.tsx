"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useState, type KeyboardEvent } from "react";

import { SearchIcon } from "@/components/ui/Icons";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { useRestoreFocus } from "@/hooks/useRestoreFocus";
import type { AdminPermission } from "@/lib/permissions";

import { paletteCommands } from "./palette-commands";

const KEY_HINTS = [
  ["↑ ↓", "Move"],
  ["Enter", "Open"],
  ["Esc", "Close"],
] as const;

export function CommandPalette({
  permissions,
  onClose,
}: {
  permissions: readonly AdminPermission[];
  onClose: () => void;
}) {
  const router = useRouter();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const commands = paletteCommands(query, permissions);
  const selected = Math.max(0, Math.min(activeIndex, commands.length - 1));
  const optionId = (index: number) => `${listId}-option-${index}`;

  useBodyScrollLock(true);
  useEscapeKey(true, onClose);
  useRestoreFocus(true);

  useEffect(() => {
    document.getElementById(`${listId}-option-${selected}`)?.scrollIntoView({ block: "nearest" });
  }, [listId, selected]);

  function open(href: string) {
    onClose();
    router.push(href);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const count = commands.length;
    if (event.key === "Tab") event.preventDefault();
    if (!count) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((selected + 1) % count);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((selected - 1 + count) % count);
    } else if (event.key === "Enter") {
      event.preventDefault();
      open(commands[selected].href);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-scrim/50 px-4 pt-20 sm:pt-28"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search and jump to"
        onMouseDown={(event) => event.stopPropagation()}
        className="w-full max-w-xl animate-pop-in overflow-hidden rounded-card bg-surface shadow-pop"
      >
        <div className="flex items-center gap-3 border-b border-line px-5 text-ink-muted">
          <SearchIcon />
          <input
            autoFocus
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={commands.length ? optionId(selected) : undefined}
            aria-label="Search pages, accounts, companies, or paste an id"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Page, email, domain, or run id"
            autoComplete="off"
            spellCheck={false}
            className="h-14 min-w-0 flex-1 bg-transparent text-base font-sans-medium text-ink placeholder:text-ink-faint focus:outline-none"
          />
        </div>
        <div
          id={listId}
          role="listbox"
          aria-label="Results"
          className="max-h-96 overflow-y-auto p-2"
        >
          {commands.map((command, index) => {
            const Icon = command.icon;
            const newGroup = index === 0 || commands[index - 1].group !== command.group;
            return (
              <div key={`${command.group}-${command.href}`} role="presentation">
                {newGroup ? (
                  <p aria-hidden className="utility-label px-3 pb-1.5 pt-2 text-2xs text-ink-faint">
                    {command.group}
                  </p>
                ) : null}
                <div
                  id={optionId(index)}
                  role="option"
                  aria-selected={index === selected}
                  onMouseMove={() => setActiveIndex(index)}
                  onClick={() => open(command.href)}
                  className={`flex cursor-pointer items-center gap-3 rounded-nest px-3 py-2.5 text-sm ${index === selected ? "bg-ink/10 text-ink" : "text-ink-muted"}`}
                >
                  <Icon />
                  <span className="shrink-0 font-sans-semibold text-ink">{command.label}</span>
                  <span className="min-w-0 truncate text-xs text-ink-faint">{command.hint}</span>
                </div>
              </div>
            );
          })}
          {commands.length === 0 ? (
            <p className="px-3 py-3 text-sm text-ink-muted">Nothing matches that.</p>
          ) : null}
        </div>
        <div className="hidden items-center gap-4 border-t border-line px-5 py-3 sm:flex">
          {KEY_HINTS.map(([keys, action]) => (
            <span key={action} className="inline-flex items-center gap-1.5 text-xs text-ink-faint">
              <kbd className="rounded-sm bg-ink/10 px-1.5 py-0.5 font-mono text-2xs text-ink-muted">
                {keys}
              </kbd>
              {action}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
