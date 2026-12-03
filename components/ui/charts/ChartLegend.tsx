import { CHART_COLOR, type ChartColor } from "./chart-theme";

export type LegendItem = { label: string; color: ChartColor; value?: string };

export function Swatch({ color }: { color: ChartColor }) {
  return (
    <span
      aria-hidden
      className="h-2.5 w-2.5 shrink-0 rounded-sm"
      style={{ background: CHART_COLOR[color] }}
    />
  );
}

/** Name, swatch and the range total, so identity never rests on colour alone. */
export function ChartLegend({ items }: { items: LegendItem[] }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-ink-muted">
      {items.map((item) => (
        <li key={item.label} className="inline-flex items-center gap-2">
          <Swatch color={item.color} />
          {item.label}
          {item.value ? <span className="font-sans-semibold text-ink">{item.value}</span> : null}
        </li>
      ))}
    </ul>
  );
}
