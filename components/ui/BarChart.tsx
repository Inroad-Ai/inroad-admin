"use client";

import {
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card } from "@/components/ui/Card";

export type BarChartSeries = { key: string; label: string; color: string };
export type BarChartPoint = { bucket: string; label: string } & Record<string, string | number>;

export function BarChart({
  eyebrow,
  title,
  points,
  series,
}: {
  eyebrow: string;
  title: string;
  points: BarChartPoint[];
  series: BarChartSeries[];
}) {
  const summary = points
    .map(
      (point) =>
        `${point.label}: ${series.map((item) => `${item.label} ${point[item.key]}`).join(", ")}`,
    )
    .join("; ");
  return (
    <Card as="section" padding="md" className="border border-line" aria-label={title}>
      <div>
        <p className="font-mono text-xs uppercase tracking-utility text-signal-amber">{eyebrow}</p>
        <h2 className="mt-1 text-lg font-semibold">{title}</h2>
      </div>
      <p className="sr-only">{`${title}. ${summary || "no data"}.`}</p>
      <div className="mt-5 h-64" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <RechartsBarChart data={points} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
            <CartesianGrid stroke="rgb(var(--color-line))" vertical={false} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "rgb(var(--color-ink-muted))", fontSize: 12 }}
            />
            <YAxis
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              tick={{ fill: "rgb(var(--color-ink-muted))", fontSize: 12 }}
            />
            <Tooltip
              labelFormatter={(_, items) => items[0]?.payload.bucket ?? ""}
              contentStyle={{
                background: "rgb(var(--color-surface))",
                borderColor: "rgb(var(--color-line))",
                borderRadius: 12,
              }}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            {series.map((item, index) => (
              <Bar
                key={item.key}
                dataKey={item.key}
                name={item.label}
                stackId="values"
                fill={item.color}
                radius={index === series.length - 1 ? [4, 4, 0, 0] : undefined}
              />
            ))}
          </RechartsBarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
