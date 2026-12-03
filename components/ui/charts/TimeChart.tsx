"use client";

import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipProps,
} from "recharts";

import { formatCompact, formatNumber } from "@/lib/format";

import {
  CHART_COLOR,
  CHART_CURSOR,
  CHART_CURSOR_LINE,
  CHART_GRID,
  CHART_SURFACE,
  CHART_TICK,
} from "./chart-theme";
import type { ChartColor } from "./chart-theme";
import { ChartData } from "./ChartData";
import { ChartEmpty } from "./ChartEmpty";
import { ChartLegend, Swatch } from "./ChartLegend";

export type TimeSeries = { key: string; label: string; color: ChartColor };
export type TimePoint = { bucket: string; label: string } & Record<string, string | number>;

const MARGIN = { top: 8, right: 20, left: 0, bottom: 0 };
const MAX_BAR = 24;
const Y_AXIS_WIDTH = 44;

function totalOf(points: TimePoint[], key: string) {
  return points.reduce((sum, point) => sum + Number(point[key] ?? 0), 0);
}

/**
 * The console's one time chart. `area` is for a single trend, `stacked` for
 * the parts of one count. Both share an axis, a tooltip, a legend with totals
 * and a data table.
 */
export function TimeChart({
  kind,
  points,
  series,
  emptyMessage = "No activity in this range.",
}: {
  kind: "area" | "stacked";
  points: TimePoint[];
  series: TimeSeries[];
  emptyMessage?: string;
}) {
  const totals = series.map((item) => totalOf(points, item.key));
  if (totals.every((total) => total === 0)) return <ChartEmpty message={emptyMessage} />;
  const summary = series
    .map((item, index) => `${item.label}: ${formatNumber(totals[index])}`)
    .join(", ");

  return (
    <div className="min-w-0">
      {series.length > 1 ? (
        <ChartLegend
          items={series.map((item, index) => ({
            label: item.label,
            color: item.color,
            value: formatCompact(totals[index]),
          }))}
        />
      ) : null}
      <div
        className={`h-64 ${series.length > 1 ? "mt-4" : ""}`}
        role="img"
        aria-label={`Totals for the range. ${summary}.`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={points} margin={MARGIN} barCategoryGap="25%">
            <CartesianGrid stroke={CHART_GRID} vertical={false} />
            <XAxis
              dataKey="label"
              tick={CHART_TICK}
              tickLine={false}
              axisLine={{ stroke: CHART_GRID }}
              interval="preserveStartEnd"
              minTickGap={28}
              tickMargin={8}
            />
            <YAxis
              allowDecimals={false}
              tick={CHART_TICK}
              tickLine={false}
              axisLine={false}
              tickCount={5}
              width={Y_AXIS_WIDTH}
              tickFormatter={formatCompact}
            />
            <Tooltip
              content={<ChartTooltip series={series} />}
              cursor={kind === "area" ? CHART_CURSOR_LINE : { fill: CHART_CURSOR }}
              isAnimationActive={false}
            />
            {series.map((item, index) =>
              kind === "area" ? (
                <Area
                  key={item.key}
                  type="monotone"
                  dataKey={item.key}
                  name={item.label}
                  stroke={CHART_COLOR[item.color]}
                  strokeWidth={2}
                  fill={CHART_COLOR[item.color]}
                  fillOpacity={0.1}
                  activeDot={{ r: 4, stroke: CHART_SURFACE, strokeWidth: 2 }}
                  isAnimationActive={false}
                />
              ) : (
                <Bar
                  key={item.key}
                  dataKey={item.key}
                  name={item.label}
                  stackId="stack"
                  fill={CHART_COLOR[item.color]}
                  stroke={CHART_SURFACE}
                  strokeWidth={1}
                  maxBarSize={MAX_BAR}
                  radius={index === series.length - 1 ? [4, 4, 0, 0] : 0}
                  isAnimationActive={false}
                />
              ),
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <ChartData points={points} series={series} />
    </div>
  );
}

function ChartTooltip({
  active,
  payload,
  label,
  series,
}: TooltipProps<number, string> & { series: TimeSeries[] }) {
  const point = payload?.[0]?.payload as TimePoint | undefined;
  if (!active || !point) return null;
  const total = series.reduce((sum, item) => sum + Number(point[item.key] ?? 0), 0);
  return (
    <div className="min-w-40 rounded-nest bg-surface px-3 py-2.5 text-xs shadow-pop">
      <p className="font-mono text-2xs text-ink-faint">{label} UTC</p>
      <dl className="mt-1.5 grid gap-1">
        {series.map((item) => (
          <div key={item.key} className="flex items-center justify-between gap-5">
            <dt className="inline-flex items-center gap-2 text-ink-muted">
              <Swatch color={item.color} />
              {item.label}
            </dt>
            <dd className="font-sans-semibold tabular-nums text-ink">
              {formatNumber(Number(point[item.key] ?? 0))}
            </dd>
          </div>
        ))}
        {series.length > 1 ? (
          <div className="mt-1 flex justify-between gap-5 border-t border-line pt-1.5">
            <dt className="text-ink-muted">Total</dt>
            <dd className="font-sans-semibold tabular-nums text-ink">{formatNumber(total)}</dd>
          </div>
        ) : null}
      </dl>
    </div>
  );
}
