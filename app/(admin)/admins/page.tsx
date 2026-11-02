import { redirect } from "next/navigation";

import { AdminManagement } from "@/components/composed/AdminManagement";
import { AccessDenied } from "@/components/composed/ReadState";
import { AdminApiError, getAdminMe } from "@/lib/api/admin";
import { getAdmins } from "@/lib/api/phase5";
import { getAdminSessionToken } from "@/lib/auth/session";
import { can } from "@/lib/permissions";

export default async function AdminsPage() {
  const token = await getAdminSessionToken();
  if (!token) redirect("/login");
  try {
    const [me, admins] = await Promise.all([getAdminMe(token), getAdmins(token)]);
    if (!can(me.permissions, "admins.manage")) return <AccessDenied />;
    return (
      <section>
        <p className="font-mono text-xs uppercase tracking-utility text-signal-amber">
          Owner controls
        </p>
        <h1 className="mt-2 text-3xl font-semibold">Administrators</h1>
        <AdminManagement admins={admins} />
      </section>
    );
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 401) redirect("/login");
    if (error instanceof AdminApiError && error.status === 403) return <AccessDenied />;
    throw error;
  }
}
