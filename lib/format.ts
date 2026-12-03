const LOCALE = "en-US";

const integer = new Intl.NumberFormat(LOCALE);
const compact = new Intl.NumberFormat(LOCALE, { notation: "compact", maximumFractionDigits: 1 });
const DATE_TIME: Intl.DateTimeFormatOptions = {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
};
const DATE: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" };
const day = new Intl.DateTimeFormat(LOCALE, { month: "short", day: "numeric", timeZone: "UTC" });

export const formatNumber = (value: number) => integer.format(value);

/** 1,284 stays exact; 12.9K and 4.2M are shortened. */
export const formatCompact = (value: number) =>
  Math.abs(value) < 10_000 ? integer.format(value) : compact.format(value);

/** No zone means the reader's own, which only the browser knows. */
export function formatDateTime(value: string, timeZone?: string) {
  const text = new Date(value).toLocaleString(LOCALE, { ...DATE_TIME, timeZone });
  return timeZone === "UTC" ? `${text} UTC` : text;
}

export function formatDate(value: string, timeZone?: string) {
  return new Date(value).toLocaleDateString(LOCALE, { ...DATE, timeZone });
}

/** Chart buckets are UTC days. */
export const formatDay = (value: string) => day.format(new Date(value));

/** `ratio` is 0 to 1. */
export function formatRatio(ratio: number) {
  return `${(ratio * 100).toFixed(ratio > 0 && ratio < 0.1 ? 1 : 0)}%`;
}

export function formatElapsed(ms: number) {
  if (ms < 1_000) return `${Math.round(ms)} ms`;
  if (ms < 60_000) return `${(ms / 1_000).toFixed(1)} s`;
  const minutes = Math.floor(ms / 60_000);
  if (minutes < 60) return `${minutes}m ${Math.round((ms % 60_000) / 1_000)}s`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

/** Like formatElapsed, for timings that may not have been recorded. */
export function formatDuration(ms: number | null | undefined) {
  return ms === null || ms === undefined ? "n/a" : formatElapsed(ms);
}

export function elapsedBetween(start?: string | null, end?: string | null) {
  if (!start || !end) return null;
  const ms = new Date(end).getTime() - new Date(start).getTime();
  return Number.isFinite(ms) && ms >= 0 ? formatElapsed(ms) : null;
}

export function humanize(value: string) {
  const text = value.replace(/[_.]+/g, " ").trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export const shortId = (id: string) => id.slice(0, 8);
