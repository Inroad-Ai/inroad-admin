"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createAdminClient } from "@/lib/api/client";
import { getAdminSessionToken } from "@/lib/auth/session";
import { env } from "@/lib/env";

export type RunActionState = {
  ok: boolean;
  code: string;
  message: string;
  runId?: string;
};

export async function retryRunAction(
  _previous: RunActionState,
  formData: FormData,
): Promise<RunActionState> {
  const parsed = z
    .object({
      runId: z.string().uuid(),
      reason: z.literal("operations"),
      note: z.string().trim().max(500).optional(),
    })
    .safeParse({
      runId: formData.get("runId"),
      reason: formData.get("reason"),
      note: formData.get("note") || undefined,
    });
  if (!parsed.success)
    return { ok: false, code: "invalid_request", message: "A reason is required." };
  const token = await getAdminSessionToken();
  if (!token) return { ok: false, code: "session_expired", message: "Your session has expired." };
  try {
    const { data, error } = await createAdminClient(token).POST("/admin/runs/{run_id}/retry", {
      params: { path: { run_id: parsed.data.runId } },
      body: { reason: parsed.data.reason, note: parsed.data.note },
    });
    if (error || !data) {
      const body = error as { error?: { code?: string; message?: string } } | undefined;
      return {
        ok: false,
        code: body?.error?.code || "retry_failed",
        message: body?.error?.message || "The run could not be retried.",
      };
    }
    revalidatePath("/runs");
    revalidatePath("/failures");
    revalidatePath("/audit");
    return {
      ok: true,
      code: "retry_queued",
      message: "Retry queued using the existing pipeline worker.",
      runId: data.run_id,
    };
  } catch {
    return { ok: false, code: "network_error", message: "The admin service is unavailable." };
  }
}

export async function cancelRunAction(
  _previous: RunActionState,
  formData: FormData,
): Promise<RunActionState> {
  const parsed = z
    .object({
      runId: z.string().uuid(),
      reason: z.literal("operations"),
      note: z.string().trim().max(500).optional(),
      confirm: z.string().email().max(320),
    })
    .safeParse({
      runId: formData.get("runId"),
      reason: formData.get("reason"),
      note: formData.get("note") || undefined,
      confirm: formData.get("confirm"),
    });
  if (!parsed.success)
    return {
      ok: false,
      code: "invalid_request",
      message: "Exact user email confirmation is required.",
    };
  const token = await getAdminSessionToken();
  if (!token) return { ok: false, code: "session_expired", message: "Your session has expired." };
  try {
    const response = await fetch(
      `${env.INROAD_ADMIN_API_URL}/admin/runs/${parsed.data.runId}/cancel`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          reason: parsed.data.reason,
          note: parsed.data.note,
          confirm: parsed.data.confirm,
        }),
        cache: "no-store",
      },
    );
    if (!response.ok)
      return { ok: false, code: "cancel_failed", message: "The run could not be cancelled." };
    revalidatePath(`/runs/${parsed.data.runId}`);
    revalidatePath("/runs");
    revalidatePath("/audit");
    return { ok: true, code: "cancelled", message: "The run was cancelled." };
  } catch {
    return { ok: false, code: "network_error", message: "The admin service is unavailable." };
  }
}
