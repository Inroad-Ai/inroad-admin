"use client";

import { useEffect, useState } from "react";

type Look = "button" | "primary" | "chip" | "key";

const LOOK: Record<Look, string> = {
  button:
    "h-9 rounded-full border border-ink/15 bg-ink/5 px-4 text-sm font-sans-bold text-ink hover:bg-ink/10",
  primary:
    "h-9 rounded-full bg-signal-amber px-4 text-sm font-sans-bold text-on-amber shadow-amber hover:bg-signal-amber-hover",
  chip: "h-6 rounded-sm bg-ink/5 px-1.5 font-mono text-2xs text-ink-muted hover:bg-ink/10 hover:text-ink",
  key: "break-all rounded-sm border border-line bg-surface-raised px-1.5 font-mono text-xs text-ink hover:border-signal-amber hover:text-signal-amber",
};

export function CopyButton({
  value,
  label,
  copiedLabel = "Copied",
  look = "button",
  title,
}: {
  value: string;
  label: string;
  copiedLabel?: string;
  look?: Look;
  title?: string;
}) {
  const [state, setState] = useState<"idle" | "done" | "blocked">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = window.setTimeout(() => setState("idle"), 2200);
    return () => window.clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setState("done");
    } catch {
      // Clipboard writes can be refused by the browser; the value stays selectable.
      setState("blocked");
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      title={title ?? `Copy ${value.length > 60 ? label.toLowerCase() : value}`}
      className={`inline-flex shrink-0 items-center justify-center whitespace-nowrap transition duration-fast ease-standard ${LOOK[look]}`}
    >
      <span aria-live="polite">
        {state === "done" ? copiedLabel : state === "blocked" ? "Copy blocked" : label}
      </span>
    </button>
  );
}
