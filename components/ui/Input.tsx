import type { InputHTMLAttributes, ReactNode } from "react";

import { CONTROL_CLASSES, CONTROL_DENSE_CLASSES } from "./control-styles";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** 40px control for filter bars and dialogs. */
  dense?: boolean;
  /** Leading icon, inside the control. */
  icon?: ReactNode;
}

export function Input({ className = "", dense = false, icon, ...props }: InputProps) {
  const control = (
    <input
      className={`${dense ? CONTROL_DENSE_CLASSES : CONTROL_CLASSES} ${icon ? "pl-10" : ""} ${className}`}
      {...props}
    />
  );
  if (!icon) return control;
  return (
    <span className="relative block">
      <span className="pointer-events-none absolute inset-y-0 left-3.5 grid place-items-center text-ink-faint">
        {icon}
      </span>
      {control}
    </span>
  );
}
