import { redirect } from "next/navigation";

import { AdminManagement } from "@/components/composed/AdminManagement";
import { CursorPager } from "@/components/composed/CursorPager";
import { AccessDenied, InvalidFilter } from "@/components/composed/ReadState";
import { PageHeader } from "@/components/ui/PageHeader";
import { AdminApiError, getAdminMe } from "@/lib/api/admin";
import { getAdmins } from "@/lib/api/admins";
import { getAdminSessionToken } from "@/lib/auth/session";
import { can } from "@/lib/permissions";

type AdminsSearch = { cursor?: string };

export default async function AdminsPage({
  searchParams,
}: {
  searchParams: Promise<AdminsSearch>;
}) {
  const search = await searchParams;
  const token = await getAdminSessionToken();
  if (!token) redirect("/login");
  try {
    const [me, admins] = await Promise.all([getAdminMe(token), getAdmins(token, search.cursor)]);
    if (!can(me.permissions, "admins.manage")) return <AccessDenied />;
    return (
      <>
        <PageHeader
          title="Administrators"
          description="People who can sign in to this console. They are separate from product users."
        />
        <AdminManagement
          admins={admins.items}
          pager={
            <CursorPager
              pathname="/admins"
              search={search}
              nextCursor={admins.next_cursor}
              count={admins.items.length}
            />
          }
        />
      </>
    );
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 401) redirect("/login");
    if (error instanceof AdminApiError && error.status === 403) return <AccessDenied />;
    if (error instanceof AdminApiError && error.status === 422)
      return <InvalidFilter resetHref="/admins" />;
    throw error;
  }
}
