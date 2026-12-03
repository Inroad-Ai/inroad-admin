"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createAdminClient } from "@/lib/api/client";
import { getAdminSessionToken } from "@/lib/auth/session";

const reason = z.enum([
  "support_request",
  "bug_investigation",
  "abuse_or_fraud",
  "data_request",
  "operations",
  "security_incident",
]);

export type OperationState = { ok: boolean; code: string; message: string };

type ApiResult = { error?: unknown };

function toState(result: ApiResult): OperationState {
  if (!result.error) return { ok: true, code: "completed", message: "Operation completed." };
  const body = result.error as { error?: { code?: string; message?: string } };
  return {
    ok: false,
    code: body.error?.code || "operation_failed",
    message: body.error?.message || "The operation could not be completed.",
  };
}

async function run(call: (token: string) => Promise<ApiResult>): Promise<OperationState> {
  const token = await getAdminSessionToken();
  if (!token) return { ok: false, code: "session_expired", message: "Your session has expired." };
  try {
    return toState(await call(token));
  } catch {
    return { ok: false, code: "network_error", message: "The admin service is unavailable." };
  }
}

export async function rerunResearchAction(
  _previous: OperationState,
  formData: FormData,
): Promise<OperationState> {
  const parsed = z
    .object({
      domain: z.string().min(1).max(253),
      reason,
      note: z.string().trim().max(500).optional(),
    })
    .safeParse({
      domain: formData.get("domain"),
      reason: formData.get("reason"),
      note: formData.get("note") || undefined,
    });
  if (!parsed.success) return { ok: false, code: "invalid_request", message: "Choose a reason." };
  const { domain, ...body } = parsed.data;
  const result = await run((token) =>
    createAdminClient(token).POST("/admin/companies/{domain}/rerun-research", {
      params: { path: { domain } },
      body,
    }),
  );
  if (result.ok) {
    revalidatePath(`/companies/${parsed.data.domain}`);
    revalidatePath("/audit");
    return { ...result, code: "research_queued", message: "Research refresh queued." };
  }
  return result;
}

const SOURCE_DONE = {
  pause: "Source paused.",
  resume: "Source resumed.",
  scan: "Scan queued.",
} as const;

export async function sourceOperationAction(
  _previous: OperationState,
  formData: FormData,
): Promise<OperationState> {
  const parsed = z
    .object({
      sourceId: z.string().uuid(),
      action: z.enum(["pause", "resume", "scan"]),
      reason,
      note: z.string().trim().max(500).optional(),
      confirm: z.string().trim().max(128).optional(),
    })
    .safeParse({
      sourceId: formData.get("sourceId"),
      action: formData.get("action"),
      reason: formData.get("reason"),
      note: formData.get("note") || undefined,
      confirm: formData.get("confirm") || undefined,
    });
  if (!parsed.success || (parsed.data.action === "pause" && !parsed.data.confirm)) {
    return {
      ok: false,
      code: "invalid_request",
      message: "Reason and source-key confirmation are required.",
    };
  }
  const { sourceId, action, ...body } = parsed.data;
  const params = { path: { source_id: sourceId } };
  const result = await run((token) => {
    const client = createAdminClient(token);
    if (action === "pause")
      return client.POST("/admin/sourcing/sources/{source_id}/pause", { params, body });
    if (action === "resume")
      return client.POST("/admin/sourcing/sources/{source_id}/resume", { params, body });
    return client.POST("/admin/sourcing/sources/{source_id}/scan", { params, body });
  });
  if (result.ok) {
    revalidatePath("/sourcing");
    revalidatePath("/audit");
    return {
      ...result,
      code: `source_${parsed.data.action}`,
      message: SOURCE_DONE[parsed.data.action],
    };
  }
  return result;
}
