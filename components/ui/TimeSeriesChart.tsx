"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card } from "@/components/ui/Card";

type Point = { bucket: string; label: string; value: number };

export function TimeSeriesChart({
  eyebrow,
  title,
  seriesLabel,
  color,
  points,
}: {
  eyebrow: string;
  title: string;
  seriesLabel: string;
  color: string;
  points: Point[];
}) {
  const summary = points.map((point) => `${point.label}: ${point.value}`).join(", ");
  return (
    <Card as="section" padding="md" className="border border-line" aria-label={title}>
      <div className="flex items-baseline justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-utility text-signal-amber">
            {eyebrow}
          </p>
          <h2 className="mt-1 text-lg font-semibold">{title}</h2>
        </div>
        <span className="text-xs text-ink-muted">UTC</span>
      </div>
      <p className="sr-only">{`${title}. ${seriesLabel}: ${summary || "no data"}.`}</p>
      <div className="mt-5 h-64" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={points} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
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
            <Line
              type="monotone"
              dataKey="value"
              name={seriesLabel}
              stroke={color}
              strokeWidth={2.5}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
