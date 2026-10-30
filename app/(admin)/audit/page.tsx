import { AccessDenied, EmptyReadState, KeyValueList } from "@/components/composed/ReadState";
import { redirect } from "next/navigation";
import { CursorPager } from "@/components/composed/CursorPager";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { AdminApiError } from "@/lib/api/admin";
import { getAudit } from "@/lib/api/phase1";
import { getAdminSessionToken } from "@/lib/auth/session";

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<{
    cursor?: string;
    admin_user_id?: string;
    action?: string;
    target_user_id?: string;
  }>;
}) {
  const search = await searchParams;
  const token = await getAdminSessionToken();
  if (!token) return null;
  try {
    const page = await getAudit(token, search);
    return (
      <section>
        <p className="font-mono text-sm uppercase tracking-utility text-signal-amber">Audit</p>
        <h1 className="mt-2 text-3xl font-semibold">Administrative access history</h1>
        <form className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            name="admin_user_id"
            defaultValue={search.admin_user_id}
            placeholder="Administrator ID"
          />
          <Input name="action" defaultValue={search.action} placeholder="Audit action" />
          <Input
            name="target_user_id"
            defaultValue={search.target_user_id}
            placeholder="Target user ID"
          />
          <Button className="py-2 text-sm" type="submit">
            Apply filters
          </Button>
        </form>
        {page.items.length === 0 ? (
          <EmptyReadState resource="audit events" />
        ) : (
          <div className="mt-6">
            <KeyValueList items={page.items as Record<string, unknown>[]} />
          </div>
        )}
        <CursorPager pathname="/audit" search={search} nextCursor={page.next_cursor} />
      </section>
    );
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 401) redirect("/login");
    if (error instanceof AdminApiError && error.status === 403) return <AccessDenied />;
    throw error;
  }
}
