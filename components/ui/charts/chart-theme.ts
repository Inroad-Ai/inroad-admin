/** Recharts takes colours as strings, so these point at the tokens rather
 * than copying values: both themes follow automatically. A colour belongs to
 * a meaning and keeps it on every page. */
export const CHART_COLOR = {
  amber: "rgb(var(--color-signal-amber))",
  amberSoft: "rgb(var(--color-signal-amber) / 0.4)",
  teal: "rgb(var(--color-signal-teal))",
  tealSoft: "rgb(var(--color-signal-teal) / 0.4)",
  rose: "rgb(var(--color-muted-rose))",
} as const;

export type ChartColor = keyof typeof CHART_COLOR;

export const CHART_GRID = "rgb(var(--color-line))";
export const CHART_CURSOR = "rgb(var(--color-ink) / 0.05)";
export const CHART_SURFACE = "rgb(var(--color-surface))";

export const CHART_TICK = {
  fill: "rgb(var(--color-ink-muted))",
  fontSize: "var(--text-2xs-size)",
  fontFamily: "var(--font-mono)",
} as const;

export const CHART_CURSOR_LINE = { stroke: "rgb(var(--color-ink) / 0.25)" } as const;
