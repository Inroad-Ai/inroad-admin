import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { AdminShell } from "@/components/composed/AdminShell";
import { AdminApiError, getAdminMe } from "@/lib/api/admin";
import { getAdminSessionToken } from "@/lib/auth/session";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const token = await getAdminSessionToken();
  if (!token) redirect("/login");
  try {
    const admin = await getAdminMe(token);
    return <AdminShell admin={admin}>{children}</AdminShell>;
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 401) redirect("/login");
    throw error;
  }
}
