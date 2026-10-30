import type { SelectHTMLAttributes } from "react";

import { CONTROL_CLASSES } from "@/components/ui/control-styles";

export function Select({ className = "", ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className={`relative inline-flex ${className}`}>
      <select
        {...props}
        className={`${CONTROL_CLASSES} cursor-pointer appearance-none pr-10 text-sm [&>option]:bg-surface [&>option]:text-ink`}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-ink-muted"
      >
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="h-4 w-4"
        >
          <path d="M3.5 6 8 10.5 12.5 6" />
        </svg>
      </span>
    </div>
  );
}
