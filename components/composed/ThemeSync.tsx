"use client";

import { useEffect } from "react";

import { DARK_MEDIA_QUERY, THEME_ATTRIBUTE } from "@/lib/theme/theme.constants";
import { resolveTheme } from "@/lib/theme/resolve-theme";
import { getStoredPreference, subscribeToPreference } from "@/lib/theme/theme-store";

export function ThemeSync() {
  useEffect(() => {
    const query = window.matchMedia(DARK_MEDIA_QUERY);
    const sync = () =>
      document.documentElement.setAttribute(
        THEME_ATTRIBUTE,
        resolveTheme(getStoredPreference(), query.matches),
      );
    sync();
    const unsubscribe = subscribeToPreference(sync);
    query.addEventListener("change", sync);
    return () => {
      unsubscribe();
      query.removeEventListener("change", sync);
    };
  }, []);
  return null;
}
