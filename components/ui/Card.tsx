import type { HTMLAttributes, ReactNode } from "react";

type CardProps = HTMLAttributes<HTMLElement> & { children: ReactNode };

export function Card({ className = "", children, ...props }: CardProps) {
  return (
    <section className={`rounded-card bg-surface p-8 shadow-card ${className}`} {...props}>
      {children}
    </section>
  );
}
