import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "quiet" | "ghost" | "danger";
type Size = "sm" | "control" | "md" | "lg";
type IconPosition = "start" | "end";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-signal-amber text-on-amber shadow-amber hover:bg-signal-amber-hover hover:shadow-amber-hover",
  quiet: "border border-ink/15 bg-ink/5 text-ink hover:bg-ink/10",
  ghost: "text-ink-muted hover:bg-ink/5 hover:text-ink",
  danger: "bg-error-subtle text-error hover:bg-error/25",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 gap-1.5 px-4 text-sm",
  /* Lines up with dense inputs and IconButton. */
  control: "h-10 gap-2 px-5 text-sm",
  md: "h-11 gap-2 px-5 text-sm",
  lg: "h-12 gap-2 px-6 text-base",
};

const BASE_CLASSES =
  "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full font-sans font-sans-bold transition duration-fast ease-standard active:translate-y-px disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none";

interface SharedProps {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  iconPosition?: IconPosition;
}

interface ButtonProps extends SharedProps, ButtonHTMLAttributes<HTMLButtonElement> {
  href?: undefined;
  loading?: boolean;
  prefetch?: undefined;
}

interface ButtonLinkProps extends SharedProps, AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  loading?: undefined;
  /** Disable prefetch for GET links that intentionally have side effects. */
  prefetch?: boolean;
}

function Spinner() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 animate-spin">
      <circle
        cx="12"
        cy="12"
        r="9"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.3"
        strokeWidth="3"
      />
      <path d="M12 3a9 9 0 0 1 9 9" fill="none" stroke="currentColor" strokeWidth="3" />
    </svg>
  );
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  icon,
  iconPosition = "start",
  loading = false,
  href,
  prefetch,
  children,
  ...props
}: ButtonProps | ButtonLinkProps) {
  const classes = `${BASE_CLASSES} ${SIZES[size]} ${VARIANTS[variant]} ${className}`;
  const lead = loading ? <Spinner /> : icon;
  const content = (
    <>
      {iconPosition === "start" ? lead : null}
      {children}
      {iconPosition === "end" ? lead : null}
    </>
  );

  if (href !== undefined) {
    // A one-time download must never pass through Next's router: depending on
    // the Next version, even `prefetch={false}` links can be prefetched on
    // hover. Its first GET is deliberately reserved for the user click.
    if (prefetch === false) {
      return (
        <a href={href} className={classes} {...(props as AnchorHTMLAttributes<HTMLAnchorElement>)}>
          {content}
        </a>
      );
    }
    return (
      <Link
        href={href}
        prefetch={prefetch}
        className={classes}
        {...(props as AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {content}
      </Link>
    );
  }

  const buttonProps = props as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button
      {...buttonProps}
      className={classes}
      disabled={buttonProps.disabled || loading}
      aria-busy={loading || undefined}
    >
      {content}
    </button>
  );
}
