import { formatNumber } from "@/lib/format";

import type { TimePoint, TimeSeries } from "./TimeChart";

/** The chart's numbers as a table. Exact values never depend on hover. */
export function ChartData({ points, series }: { points: TimePoint[]; series: TimeSeries[] }) {
  return (
    <details className="group mt-4 border-t border-line pt-3">
      <summary className="inline-flex cursor-pointer list-none items-center text-xs font-sans-semibold text-ink-muted transition-colors duration-fast hover:text-ink [&::-webkit-details-marker]:hidden">
        <span className="group-open:hidden">Show data table</span>
        <span className="hidden group-open:inline">Hide data table</span>
      </summary>
      <div className="mt-3 max-h-64 overflow-auto rounded-nest bg-surface-raised">
        <table className="w-full text-xs">
          <thead className="sticky top-0 bg-surface-raised text-ink-faint">
            <tr>
              <th scope="col" className="px-3 py-2 text-left font-sans-medium">
                Date (UTC)
              </th>
              {series.map((item) => (
                <th key={item.key} scope="col" className="px-3 py-2 text-right font-sans-medium">
                  {item.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {points.map((point) => (
              <tr key={point.bucket}>
                <td className="px-3 py-1.5 text-ink-muted">{point.label}</td>
                {series.map((item) => (
                  <td key={item.key} className="px-3 py-1.5 text-right tabular-nums text-ink">
                    {formatNumber(Number(point[item.key] ?? 0))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
