"use client";

import { useSyncExternalStore } from "react";

import {
  getStoredPreference,
  setStoredPreference,
  subscribeToPreference,
} from "@/lib/theme/theme-store";
import type { ThemePreference } from "@/lib/theme/theme.types";

const options: readonly { value: ThemePreference; label: string; icon: string }[] = [
  { value: "light", label: "Light", icon: "☀" },
  { value: "dark", label: "Dark", icon: "◐" },
  { value: "system", label: "System", icon: "◌" },
];

export function ThemeControl({ compact = false }: { compact?: boolean }) {
  const preference = useSyncExternalStore(subscribeToPreference, getStoredPreference, () => "dark");
  if (compact) {
    const index = options.findIndex((option) => option.value === preference);
    const next = options[(index + 1) % options.length];
    return (
      <button
        type="button"
        title={`Theme: ${options[index].label}. Switch to ${next.label}.`}
        aria-label={`Theme: ${options[index].label}. Switch to ${next.label}.`}
        onClick={() => setStoredPreference(next.value)}
        className="grid h-9 w-9 place-items-center rounded-full border border-line text-sm text-ink-muted hover:bg-surface-raised hover:text-ink"
      >
        {options[index].icon}
      </button>
    );
  }
  return (
    <div
      role="group"
      aria-label="Theme"
      className="inline-flex w-full gap-0.5 rounded-full border border-line bg-paper p-1"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === preference}
          onClick={() => setStoredPreference(option.value)}
          className={`inline-flex flex-1 items-center justify-center gap-1 rounded-full px-2 py-2 text-xs font-medium transition ${option.value === preference ? "bg-surface text-ink shadow-nest" : "text-ink-muted hover:text-ink"}`}
        >
          <span aria-hidden>{option.icon}</span>
          {option.label}
        </button>
      ))}
    </div>
  );
}
