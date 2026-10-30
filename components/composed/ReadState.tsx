import { EmptyState } from "@/components/ui/EmptyState";

export function AccessDenied() {
  return (
    <section className="rounded-card bg-surface p-6 text-center shadow-card">
      <h2 className="text-lg font-sans-semibold">Access denied</h2>
      <EmptyState className="mt-2">Your administrator role cannot view this resource.</EmptyState>
    </section>
  );
}

export function EmptyReadState({ resource }: { resource: string }) {
  return (
    <section className="rounded-card bg-surface p-6 text-center shadow-card">
      <h2 className="text-lg font-sans-semibold">No {resource} found</h2>
      <EmptyState className="mt-2">There is nothing to show yet.</EmptyState>
    </section>
  );
}

export function KeyValueList({ items }: { items: Record<string, unknown>[] }) {
  if (items.length === 0) return null;
  const keys = Object.keys(items[0]);
  return (
    <div className="overflow-x-auto rounded-card border border-ink/10">
      <table className="w-full text-left text-sm">
        <thead className="bg-surface text-ink-muted">
          <tr>
            {keys.map((key) => (
              <th key={key} className="px-4 py-3 font-medium">
                {key}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <tr key={`${String(item.id ?? index)}`} className="border-t border-ink/10">
              {keys.map((key) => (
                <td key={key} className="px-4 py-3">
                  {format(item[key])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function format(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}
