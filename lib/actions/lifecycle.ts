"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createAdminClient } from "@/lib/api/client";
import { getDeletionStatus, getExportStatus } from "@/lib/api/phase5";
import { getAdminSessionToken } from "@/lib/auth/session";

const reasons = z.enum([
  "support_request",
  "bug_investigation",
  "abuse_or_fraud",
  "data_request",
  "operations",
  "security_incident",
]);

const actionInput = z.object({
  userId: z.string().uuid(),
  reason: reasons,
  note: z.string().trim().max(500).optional(),
  confirm: z.string().trim().max(320).optional(),
});

export type JobActionState = {
  ok: boolean;
  code: string;
  message: string;
  jobId?: string;
  status?: string;
  downloadUrl?: string;
};

const initialError = (message: string): JobActionState => ({
  ok: false,
  code: "invalid_request",
  message,
});

function apiFailure(error: unknown, fallback: string): JobActionState {
  const body = error as { error?: { code?: string; message?: string } } | undefined;
  return {
    ok: false,
    code: body?.error?.code || "action_failed",
    message: body?.error?.message || fallback,
  };
}

export async function exportUserAction(
  _previous: JobActionState,
  formData: FormData,
): Promise<JobActionState> {
  const parsed = actionInput.safeParse({
    userId: formData.get("userId"),
    reason: formData.get("reason"),
    note: formData.get("note") || undefined,
  });
  if (!parsed.success) return initialError("Choose a reason before exporting.");
  const token = await getAdminSessionToken();
  if (!token) return initialError("Your session has expired.");
  try {
    const { data, error } = await createAdminClient(token).POST("/admin/users/{user_id}/export", {
      params: { path: { user_id: parsed.data.userId } },
      body: { reason: parsed.data.reason, note: parsed.data.note },
    });
    if (error || !data) return apiFailure(error, "The export could not be queued.");
    revalidatePath("/audit");
    return {
      ok: true,
      code: "export_queued",
      message: "Export queued. This dialog will update when the download is ready.",
      jobId: data.job_id,
      status: data.status,
    };
  } catch {
    return { ok: false, code: "network_error", message: "The admin service is unavailable." };
  }
}

export async function deleteUserAction(
  _previous: JobActionState,
  formData: FormData,
): Promise<JobActionState> {
  const parsed = actionInput.safeParse({
    userId: formData.get("userId"),
    reason: formData.get("reason"),
    note: formData.get("note") || undefined,
    confirm: formData.get("confirm") || undefined,
  });
  if (!parsed.success || !parsed.data.confirm)
    return initialError("Reason and exact email confirmation are required.");
  const token = await getAdminSessionToken();
  if (!token) return initialError("Your session has expired.");
  try {
    const { data, error } = await createAdminClient(token).POST("/admin/users/{user_id}/delete", {
      params: { path: { user_id: parsed.data.userId } },
      body: {
        reason: parsed.data.reason,
        note: parsed.data.note,
        confirm: parsed.data.confirm,
      },
    });
    if (error || !data) return apiFailure(error, "The deletion could not be queued.");
    revalidatePath("/users");
    revalidatePath("/audit");
    return {
      ok: true,
      code: "deletion_queued",
      message: "Deletion queued. Intelligence will be cleared before the API account.",
      jobId: data.job_id,
      status: data.status,
    };
  } catch {
    return { ok: false, code: "network_error", message: "The admin service is unavailable." };
  }
}

export async function setUserDisabledAction(
  _previous: JobActionState,
  formData: FormData,
): Promise<JobActionState> {
  const parsed = actionInput.extend({ action: z.enum(["disable", "enable"]) }).safeParse({
    userId: formData.get("userId"),
    action: formData.get("action"),
    reason: formData.get("reason"),
    note: formData.get("note") || undefined,
    confirm: formData.get("confirm") || undefined,
  });
  if (!parsed.success || (parsed.data.action === "disable" && !parsed.data.confirm)) {
    return initialError("Reason and exact email confirmation are required to disable a user.");
  }
  const token = await getAdminSessionToken();
  if (!token) return initialError("Your session has expired.");
  try {
    const body = {
      reason: parsed.data.reason,
      note: parsed.data.note,
      confirm: parsed.data.action === "disable" ? parsed.data.confirm : undefined,
    };
    const response =
      parsed.data.action === "disable"
        ? await createAdminClient(token).POST("/admin/users/{user_id}/disable", {
            params: { path: { user_id: parsed.data.userId } },
            body,
          })
        : await createAdminClient(token).POST("/admin/users/{user_id}/enable", {
            params: { path: { user_id: parsed.data.userId } },
            body,
          });
    if (response.error) return apiFailure(response.error, "The user status could not be changed.");
    revalidatePath(`/users/${parsed.data.userId}`);
    revalidatePath("/users");
    revalidatePath("/audit");
    return {
      ok: true,
      code: `user_${parsed.data.action}d`,
      message:
        parsed.data.action === "disable"
          ? "User disabled and refresh tokens revoked."
          : "User enabled again.",
    };
  } catch {
    return { ok: false, code: "network_error", message: "The admin service is unavailable." };
  }
}

function localDownloadUrl(jobId: string, apiUrl?: string | null): string | undefined {
  if (!apiUrl) return undefined;
  const token = new URL(apiUrl, "http://internal").searchParams.get("token");
  return token ? `/api/exports/${jobId}?token=${encodeURIComponent(token)}` : undefined;
}

export async function pollExportAction(jobId: string): Promise<JobActionState> {
  if (!z.string().uuid().safeParse(jobId).success) return initialError("Invalid export job.");
  const token = await getAdminSessionToken();
  if (!token) return initialError("Your session has expired.");
  try {
    const job = await getExportStatus(token, jobId);
    return {
      ok: job.status !== "failed",
      code: job.error_code || `export_${job.status}`,
      message:
        job.status === "succeeded"
          ? "Export ready. The download link works once."
          : job.status === "failed"
            ? "Export failed. No data file was retained."
            : "Export is being prepared.",
      jobId,
      status: job.status,
      downloadUrl: localDownloadUrl(jobId, job.download_url),
    };
  } catch {
    return { ok: false, code: "network_error", message: "Export status is unavailable." };
  }
}

export async function pollDeletionAction(jobId: string): Promise<JobActionState> {
  if (!z.string().uuid().safeParse(jobId).success) return initialError("Invalid deletion job.");
  const token = await getAdminSessionToken();
  if (!token) return initialError("Your session has expired.");
  try {
    const job = await getDeletionStatus(token, jobId);
    return {
      ok: job.status !== "failed",
      code: job.error_code || `deletion_${job.status}`,
      message:
        job.status === "succeeded"
          ? "User deletion completed."
          : job.status === "failed"
            ? "Deletion failed. The API user was retained."
            : "Deletion is in progress.",
      jobId,
      status: job.status,
    };
  } catch {
    return { ok: false, code: "network_error", message: "Deletion status is unavailable." };
  }
}
