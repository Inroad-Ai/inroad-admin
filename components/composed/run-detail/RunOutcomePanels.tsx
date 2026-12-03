import { Card } from "@/components/ui/Card";
import type { CategoryResult, ProviderRow, ServiceTime } from "@/lib/run-findings";
import { formatDuration } from "@/lib/format";
import { SERVICE_NAME } from "@/lib/run-journey";

import {
  EYEBROW,
  PILL_BASE,
  SERVICE_BAR,
  SERVICE_TAG,
  STATUS_PILL,
  STATUS_TEXT,
  TAG_BASE,
} from "./run-styles";
import { StatusIcon } from "./StatusIcon";

function PanelHead({ title, sub, id }: { title: string; sub: string; id: string }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-line px-5 py-4">
      <h2 id={id} className="text-base font-sans-semibold tracking-heading">
        {title}
      </h2>
      <p className="text-sm text-ink-muted">{sub}</p>
    </div>
  );
}

export function TimeByService({ services, total }: { services: ServiceTime[]; total: number }) {
  const longest = Math.max(
    1,
    ...services.flatMap((item) => item.rows.map((row) => row.value ?? 0)),
  );
  return (
    <Card as="section" padding="none" aria-labelledby="time-title">
      <PanelHead
        id="time-title"
        title="Time by service"
        sub={`Where the ${formatDuration(total)} went.`}
      />
      <div className="px-5 py-4">
        <div className="flex h-3 overflow-hidden rounded-sm bg-surface-raised">
          {services.map((item) => (
            <span
              key={item.service}
              className={`h-full ${SERVICE_BAR[item.service]}`}
              style={{ width: `${item.share * 100}%` }}
            />
          ))}
        </div>
        <p className="mb-2 mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
          {services.map((item) => (
            <span key={item.service} className="inline-flex items-center gap-1.5">
              <span className={`h-2.5 w-2.5 rounded-sm ${SERVICE_BAR[item.service]}`} />
              {SERVICE_NAME[item.service]} · {formatDuration(item.total)} ·{" "}
              {Math.round(item.share * 100)}%
            </span>
          ))}
        </p>
        {services.map((item) => (
          <div key={item.service} className="border-t border-line py-3">
            <div className="mb-2 flex flex-wrap items-baseline gap-2">
              <span className={`${TAG_BASE} ${SERVICE_TAG[item.service]}`}>
                {SERVICE_NAME[item.service]}
              </span>
              <span className={EYEBROW}>{Math.round(item.share * 100)}% of run</span>
              <span className="ml-auto font-mono text-sm font-sans-semibold tabular-nums">
                {formatDuration(item.total)}
              </span>
            </div>
            {item.rows.map(({ step, value }) => (
              <div
                key={step.n}
                className="grid grid-cols-[minmax(0,10rem)_1fr_4rem] items-center gap-2.5 py-0.5"
              >
                <span
                  className={`truncate text-xs ${step.status === "failed" ? "text-error" : "text-ink-muted"}`}
                >
                  {step.n} · {step.title}
                </span>
                <span className="relative h-2 overflow-hidden rounded-sm bg-surface-raised">
                  {value !== null ? (
                    <span
                      className={`absolute inset-y-0 left-0 rounded-sm ${step.status === "failed" ? "bg-error" : SERVICE_BAR[step.service]} ${step.timing === "estimated" ? "opacity-40" : ""}`}
                      style={{ width: `${Math.max(1.2, (value / longest) * 100)}%` }}
                    />
                  ) : null}
                </span>
                <span
                  className={`text-right font-mono text-xs tabular-nums ${step.status === "failed" ? "text-error" : "text-ink-muted"}`}
                >
                  {value === null
                    ? step.status === "skipped"
                      ? "skipped"
                      : "not timed"
                    : `${step.timing === "estimated" ? "~" : ""}${formatDuration(value)}`}
                </span>
              </div>
            ))}
            {item.note ? <p className="mt-1.5 text-xs text-ink-faint">{item.note}</p> : null}
          </div>
        ))}
      </div>
    </Card>
  );
}

export function UserResult({ categories }: { categories: CategoryResult[] }) {
  return (
    <Card as="section" padding="none" aria-labelledby="result-title">
      <PanelHead
        id="result-title"
        title="What the user got"
        sub={`${categories.length} research categories, and why each one is empty or full.`}
      />
      <ul className="grid gap-2 px-5 py-4 sm:grid-cols-2">
        {categories.map((item) => (
          <li
            key={item.name}
            className="flex min-w-0 items-start gap-2.5 rounded-nest border border-line bg-surface-raised px-3 py-2.5"
          >
            <StatusIcon status={item.status} size={20} />
            <div className="min-w-0">
              <p className="text-sm font-sans-semibold">{item.name}</p>
              <p className={`text-xs font-sans-semibold ${STATUS_TEXT[item.status]}`}>
                {item.label}
              </p>
              <p className="text-xs text-ink-muted">
                {item.reason}
                {item.step ? (
                  <>
                    {" · "}
                    <a href={`#step-${item.step}`} data-goto-step={item.step} className="underline">
                      step {item.step}
                    </a>
                  </>
                ) : null}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function safeUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function OutsideServices({
  rows,
  pages,
}: {
  rows: ProviderRow[];
  pages: { url: string; page_type?: string | null; acquired_via?: string | null }[];
}) {
  return (
    <Card as="section" padding="none" aria-labelledby="outside-title">
      <PanelHead
        id="outside-title"
        title="Outside services used"
        sub="Calls this request made beyond Inroad."
      />
      <div className="px-5 py-4">
        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead className={EYEBROW}>
                <tr className="border-b border-line">
                  <th className="pb-2 pr-3 font-normal">Service</th>
                  <th className="pb-2 pr-3 font-normal">Used for</th>
                  <th className="pb-2 pr-3 text-right font-normal">Calls</th>
                  <th className="pb-2 pr-3 text-right font-normal">Retries</th>
                  <th className="pb-2 pr-3 text-right font-normal">Tokens in / out</th>
                  <th className="pb-2 font-normal">Outcome</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={`${row.provider}-${row.usedFor}`}
                    className="border-b border-line last:border-b-0"
                  >
                    <td className="py-2.5 pr-3 font-mono">{row.provider}</td>
                    <td className="py-2.5 pr-3 text-ink-muted">{row.usedFor}</td>
                    <td className="py-2.5 pr-3 text-right font-mono tabular-nums">{row.calls}</td>
                    <td className="py-2.5 pr-3 text-right font-mono tabular-nums">{row.retries}</td>
                    <td className="py-2.5 pr-3 text-right font-mono tabular-nums">{row.tokens}</td>
                    <td className="py-2.5">
                      <span className={`${PILL_BASE} ${STATUS_PILL[row.outcome.status]}`}>
                        {row.outcome.label}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-ink-muted">No outside service usage was recorded.</p>
        )}
        {pages.map((page, index) => {
          const href = safeUrl(page.url);
          return (
            <div
              key={`${page.url}-${index}`}
              className="mt-3 flex flex-wrap items-center gap-2.5 rounded-nest border border-line bg-surface-raised px-3 py-2"
            >
              <span className={EYEBROW}>Page read</span>
              {href ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="min-w-0 break-all font-mono text-xs text-signal-teal hover:text-signal-teal-hover"
                >
                  {page.url}
                </a>
              ) : (
                <span className="min-w-0 break-all font-mono text-xs">{page.url}</span>
              )}
              {page.page_type ? (
                <span className={`${TAG_BASE} border border-line text-ink-muted`}>
                  {page.page_type}
                </span>
              ) : null}
              {page.acquired_via ? (
                <span className="text-xs text-ink-faint">via {page.acquired_via}</span>
              ) : null}
            </div>
          );
        })}
        <p className="mt-4 text-xs text-ink-faint">
          Admin access is audited. Keep customer data inside approved support workflows.
        </p>
      </div>
    </Card>
  );
}
