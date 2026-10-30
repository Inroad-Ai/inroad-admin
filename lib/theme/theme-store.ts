import { DEFAULT_THEME_PREFERENCE, THEME_STORAGE_KEY } from "./theme.constants";
import { isThemePreference } from "./resolve-theme";
import type { ThemePreference } from "./theme.types";

const listeners = new Set<() => void>();
let sessionPreference: ThemePreference | null = null;

export function getStoredPreference(): ThemePreference {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (isThemePreference(stored)) return stored;
  } catch {
    // Storage may be blocked; retain the choice in memory for this tab.
  }
  return sessionPreference ?? DEFAULT_THEME_PREFERENCE;
}

export function setStoredPreference(preference: ThemePreference): void {
  sessionPreference = preference;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // The in-memory preference is enough for the active session.
  }
  listeners.forEach((listener) => listener());
}

export function subscribeToPreference(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}
