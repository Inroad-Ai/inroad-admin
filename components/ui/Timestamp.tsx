"use client";

import { useSyncExternalStore } from "react";

import { formatDate, formatDateTime } from "@/lib/format";

const subscribe = () => () => {};

/** The admin's local time, with the exact UTC value in the tooltip. The
 * server does not know the admin's timezone, so it renders UTC and the
 * browser replaces it after hydration. */
export function Timestamp({ value, dateOnly = false }: { value: string; dateOnly?: boolean }) {
  const local = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const zone = local ? undefined : "UTC";
  const iso = new Date(value).toISOString();
  return (
    <time dateTime={iso} title={iso} className="whitespace-nowrap tabular-nums">
      {dateOnly ? formatDate(value, zone) : formatDateTime(value, zone)}
    </time>
  );
}
