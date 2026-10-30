"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createAdminClient } from "@/lib/api/client";
import { getAdminSessionToken } from "@/lib/auth/session";

export type RevealState = {
  ok: boolean;
  code: string;
  message: string;
  value?: string;
};

const revealInput = z.object({
  userId: z.string().uuid(),
  field: z.enum(["email", "phone", "resume", "outreach_body"]),
  reason: z.enum([
    "support_request",
    "bug_investigation",
    "abuse_or_fraud",
    "data_request",
    "operations",
    "security_incident",
  ]),
  itemId: z.string().uuid().optional(),
  note: z.string().trim().max(500).optional(),
});

/** Reveals only through the server so the session token remains HttpOnly. */
export async function revealUserFieldAction(
  _previous: RevealState,
  formData: FormData,
): Promise<RevealState> {
  const parsed = revealInput.safeParse({
    userId: formData.get("userId"),
    field: formData.get("field"),
    reason: formData.get("reason"),
    itemId: formData.get("itemId") || undefined,
    note: formData.get("note") || undefined,
  });
  if (!parsed.success)
    return { ok: false, code: "invalid_request", message: "Invalid reveal request." };
  if (parsed.data.field === "outreach_body" && !parsed.data.itemId) {
    return { ok: false, code: "item_required", message: "Choose an outreach draft first." };
  }
  const token = await getAdminSessionToken();
  if (!token) return { ok: false, code: "session_expired", message: "Your session has expired." };
  try {
    const { data, error } = await createAdminClient(token).POST("/admin/users/{user_id}/reveal", {
      params: { path: { user_id: parsed.data.userId } },
      body: {
        field: parsed.data.field,
        reason: parsed.data.reason,
        item_id: parsed.data.itemId,
        note: parsed.data.note || undefined,
      },
    });
    if (error || !data) {
      return { ok: false, code: "reveal_failed", message: "The value could not be revealed." };
    }
    revalidatePath(`/users/${parsed.data.userId}`);
    revalidatePath("/audit");
    return {
      ok: true,
      code: "revealed",
      message: "The value was revealed and the access was audited.",
      value: typeof data.value === "string" ? data.value : JSON.stringify(data.value),
    };
  } catch {
    return {
      ok: false,
      code: "network_error",
      message: "The admin service is unavailable. Try again.",
    };
  }
}
