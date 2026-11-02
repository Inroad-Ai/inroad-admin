"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getAdminSessionToken } from "@/lib/auth/session";
import { env } from "@/lib/env";

const reason = z.enum([
  "support_request",
  "bug_investigation",
  "abuse_or_fraud",
  "data_request",
  "operations",
  "security_incident",
]);

export type OperationState = { ok: boolean; code: string; message: string };

async function post(path: string, body: unknown): Promise<OperationState> {
  const token = await getAdminSessionToken();
  if (!token) return { ok: false, code: "session_expired", message: "Your session has expired." };
  try {
    const response = await fetch(`${env.INROAD_ADMIN_API_URL}${path}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    if (response.ok) return { ok: true, code: "completed", message: "Operation completed." };
    const payload = (await response.json().catch(() => null)) as {
      error?: { code?: string; message?: string };
    } | null;
    return {
      ok: false,
      code: payload?.error?.code || "operation_failed",
      message: payload?.error?.message || "The operation could not be completed.",
    };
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
  const result = await post(
    `/admin/companies/${encodeURIComponent(parsed.data.domain)}/rerun-research`,
    {
      reason: parsed.data.reason,
      note: parsed.data.note,
    },
  );
  if (result.ok) {
    revalidatePath(`/companies/${parsed.data.domain}`);
    revalidatePath("/audit");
    return { ...result, code: "research_queued", message: "Research refresh queued." };
  }
  return result;
}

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
  const result = await post(
    `/admin/sourcing/sources/${parsed.data.sourceId}/${parsed.data.action}`,
    {
      reason: parsed.data.reason,
      note: parsed.data.note,
      confirm: parsed.data.confirm,
    },
  );
  if (result.ok) {
    revalidatePath("/sourcing");
    revalidatePath("/audit");
    return {
      ...result,
      code: `source_${parsed.data.action}`,
      message: `Source ${parsed.data.action} completed.`,
    };
  }
  return result;
}
