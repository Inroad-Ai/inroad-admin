"use client";

import { useSyncExternalStore } from "react";

import { IconButton } from "@/components/ui/IconButton";
import { MonitorIcon, MoonIcon, SunIcon, type IconComponent } from "@/components/ui/Icons";
import {
  getStoredPreference,
  setStoredPreference,
  subscribeToPreference,
} from "@/lib/theme/theme-store";
import type { ThemePreference } from "@/lib/theme/theme.types";

const OPTIONS: readonly { value: ThemePreference; label: string; icon: IconComponent }[] = [
  { value: "light", label: "Light", icon: SunIcon },
  { value: "dark", label: "Dark", icon: MoonIcon },
  { value: "system", label: "System", icon: MonitorIcon },
];

/** Cycles light, dark, system. Same stored preference as the web app. */
export function ThemeControl() {
  const preference = useSyncExternalStore(
    subscribeToPreference,
    getStoredPreference,
    () => "dark" as ThemePreference,
  );
  const index = OPTIONS.findIndex((option) => option.value === preference);
  const current = OPTIONS[index] ?? OPTIONS[1];
  const next = OPTIONS[(index + 1) % OPTIONS.length];
  const Icon = current.icon;
  const label = `Theme: ${current.label}. Switch to ${next.label}.`;
  return (
    <IconButton label={label} title={label} onClick={() => setStoredPreference(next.value)}>
      <Icon />
    </IconButton>
  );
}
