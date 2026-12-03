import type { ReactNode } from "react";

import { humanize } from "@/lib/format";

/** Readable rendering for data whose shape the API does not fix. */
export function StructuredValue({ value }: { value: unknown }): ReactNode {
  if (value === null || value === undefined || value === "") {
    return <span className="text-ink-faint">None</span>;
  }
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) {
    if (!value.length) return <span className="text-ink-faint">None</span>;
    return (
      <ul className="grid gap-1.5">
        {value.map((item, index) => (
          <li key={index}>
            <StructuredValue value={item} />
          </li>
        ))}
      </ul>
    );
  }
  if (typeof value === "object") {
    return (
      <dl className="grid gap-1.5">
        {Object.entries(value).map(([key, item]) => (
          <div key={key} className="flex flex-wrap gap-x-3">
            <dt className="text-ink-faint">{humanize(key)}</dt>
            <dd className="min-w-0 break-words">
              <StructuredValue value={item} />
            </dd>
          </div>
        ))}
      </dl>
    );
  }
  return String(value);
}
