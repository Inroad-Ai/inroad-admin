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
const role = z.enum(["viewer", "support", "operator", "owner"]);

export type AdminActionState = { ok: boolean; code: string; message: string };
const INVALID: AdminActionState = {
  ok: false,
  code: "invalid_request",
  message: "Check the form and try again.",
};

function failure(error: unknown, fallback: string): AdminActionState {
  const body = error as { error?: { code?: string; message?: string } } | undefined;
  return {
    ok: false,
    code: body?.error?.code || "action_failed",
    message: body?.error?.message || fallback,
  };
}

export async function inviteAdminAction(
  _previous: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const parsed = z
    .object({
      email: z.string().trim().email().max(320),
      name: z.string().trim().max(200).optional(),
      role,
      reason,
      note: z.string().trim().max(500).optional(),
    })
    .safeParse({
      email: formData.get("email"),
      name: formData.get("name") || undefined,
      role: formData.get("role"),
      reason: formData.get("reason"),
      note: formData.get("note") || undefined,
    });
  if (!parsed.success) return INVALID;
  const token = await getAdminSessionToken();
  if (!token) return { ok: false, code: "session_expired", message: "Your session expired." };
  try {
    const { data, error } = await createAdminClient(token).POST("/admin/admins", {
      body: parsed.data,
    });
    if (error || !data) return failure(error, "Administrator could not be invited.");
    revalidatePath("/admins");
    revalidatePath("/audit");
    return { ok: true, code: "admin_invited", message: "Approved Google account added." };
  } catch {
    return { ok: false, code: "network_error", message: "The admin service is unavailable." };
  }
}

export async function updateAdminAction(
  _previous: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const parsed = z
    .object({
      adminId: z.string().uuid(),
      role,
      status: z.enum(["active", "disabled"]),
      reason,
      note: z.string().trim().max(500).optional(),
    })
    .safeParse({
      adminId: formData.get("adminId"),
      role: formData.get("role"),
      status: formData.get("status"),
      reason: formData.get("reason"),
      note: formData.get("note") || undefined,
    });
  if (!parsed.success) return INVALID;
  const token = await getAdminSessionToken();
  if (!token) return { ok: false, code: "session_expired", message: "Your session expired." };
  try {
    const { adminId, ...body } = parsed.data;
    const { data, error } = await createAdminClient(token).PATCH("/admin/admins/{admin_id}", {
      params: { path: { admin_id: adminId } },
      body,
    });
    if (error || !data) return failure(error, "Administrator could not be updated.");
    revalidatePath("/admins");
    revalidatePath("/audit");
    return {
      ok: true,
      code: "admin_updated",
      message: "Role/status updated and all existing sessions revoked.",
    };
  } catch {
    return { ok: false, code: "network_error", message: "The admin service is unavailable." };
  }
}
