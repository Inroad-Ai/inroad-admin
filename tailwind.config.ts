import type { Config } from "tailwindcss";

function withOpacity(variable: string) {
  return `rgb(var(${variable}) / <alpha-value>)`;
}

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: withOpacity("--color-ink"),
        "ink-muted": withOpacity("--color-ink-muted"),
        surface: withOpacity("--color-surface"),
        paper: withOpacity("--color-paper"),
        "signal-amber": withOpacity("--color-signal-amber"),
        "signal-teal": withOpacity("--color-signal-teal"),
        "on-amber": withOpacity("--color-on-amber"),
      },
      fontFamily: {
        sans: ["var(--font-body)"],
        mono: ["var(--font-mono)"],
      },
      borderRadius: { card: "var(--radius-card)", full: "var(--radius-full)" },
    },
  },
  plugins: [],
};

export default config;
