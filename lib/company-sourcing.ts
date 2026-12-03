import { z } from "zod";

const run = z.object({
  id: z.string(),
  status: z.string(),
  error_code: z.string().nullish(),
  created_at: z.string(),
  completed_at: z.string().nullish(),
});

/** Sourcing's company summary crosses the admin API as an untyped object.
 * Anything that does not match is shown as plain key/value data instead. */
const summary = z.object({
  latest_research: run.nullish(),
  recent_runs: z.array(run),
  people_count: z.number(),
  signals_count: z.number(),
});

export type CompanySourcing = z.infer<typeof summary>;

export function parseCompanySourcing(value: unknown): CompanySourcing | null {
  const parsed = summary.safeParse(value);
  return parsed.success ? parsed.data : null;
}
