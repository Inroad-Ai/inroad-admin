"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createAdminClient } from "@/lib/api/client";
import { getAdminSessionToken } from "@/lib/auth/session";

export type UserOperationState = {
  ok: boolean;
  code: string;
  message: string;
};

const operationInput = z.object({
  userId: z.string().uuid(),
  action: z.literal("force-logout"),
  reason: z.enum([
    "support_request",
    "bug_investigation",
    "abuse_or_fraud",
    "data_request",
    "operations",
    "security_incident",
  ]),
  note: z.string().trim().max(500).optional(),
});

export async function userOperationAction(
  _previous: UserOperationState,
  formData: FormData,
): Promise<UserOperationState> {
  const parsed = operationInput.safeParse({
    userId: formData.get("userId"),
    action: formData.get("action"),
    reason: formData.get("reason"),
    note: formData.get("note") || undefined,
  });
  if (!parsed.success) return { ok: false, code: "invalid_request", message: "Choose a reason." };
  const token = await getAdminSessionToken();
  if (!token) return { ok: false, code: "session_expired", message: "Your session has expired." };
  const { userId, action, reason, note } = parsed.data;
  try {
    const { error } = await createAdminClient(token).POST("/admin/users/{user_id}/force-logout", {
      params: { path: { user_id: userId } },
      body: { reason, note },
    });
    if (error)
      return {
        ok: false,
        code: "force_logout_failed",
        message: "Sessions could not be revoked.",
      };
    revalidatePath(`/users/${userId}`);
    revalidatePath("/audit");
    return {
      ok: true,
      code: action.replace("-", "_"),
      message: "All user sessions were revoked.",
    };
  } catch {
    return { ok: false, code: "network_error", message: "The admin service is unavailable." };
  }
}
