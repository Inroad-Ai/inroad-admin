import type { SelectHTMLAttributes } from "react";

import { CONTROL_CLASSES, CONTROL_DENSE_CLASSES } from "./control-styles";
import { ChevronDownIcon } from "./Icons";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  dense?: boolean;
}

export function Select({ className = "", dense = false, ...props }: SelectProps) {
  return (
    <div className={`relative flex w-full ${className}`}>
      <select
        {...props}
        className={`${dense ? CONTROL_DENSE_CLASSES : `${CONTROL_CLASSES} text-sm`} cursor-pointer appearance-none pr-10 [&>option]:bg-surface [&>option]:text-ink`}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-ink-muted"
      >
        <ChevronDownIcon open={false} />
      </span>
    </div>
  );
}
