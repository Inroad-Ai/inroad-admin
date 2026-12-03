import { redirect } from "next/navigation";

import { CursorPager } from "@/components/composed/CursorPager";
import { AccessDenied, RecordNotFound } from "@/components/composed/ReadState";
import { UserLifecycleActions } from "@/components/composed/UserLifecycleActions";
import { IdChip } from "@/components/composed/users/IdChip";
import { UserRecord, type UserTab } from "@/components/composed/users/UserRecord";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";
import { TabLinks } from "@/components/ui/SegmentedLinks";
import { StatStrip } from "@/components/ui/Stat";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Timestamp } from "@/components/ui/Timestamp";
import { AdminApiError, getAdminMe } from "@/lib/api/admin";
import { getUser } from "@/lib/api/users";
import { getUserRecord } from "@/lib/api/user-record";
import { getAdminSessionToken } from "@/lib/auth/session";
import { formatNumber } from "@/lib/format";
import { can } from "@/lib/permissions";

const TABS: [UserTab, string][] = [
  ["profile", "Profile"],
  ["companies", "Companies"],
  ["people", "People"],
  ["outreach", "Outreach"],
  ["runs", "Runs"],
  ["connections", "Connections"],
  ["llm", "AI usage"],
  ["notifications", "Notifications"],
  ["feed", "Feed"],
  ["audit", "Audit history"],
];

export default async function UserDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ userId: string }>;
  searchParams: Promise<{ tab?: string; cursor?: string; usage_cursor?: string }>;
}) {
  const [{ userId }, search] = await Promise.all([params, searchParams]);
  const tab = TABS.find(([id]) => id === search.tab)?.[0] ?? "profile";
  const token = await getAdminSessionToken();
  if (!token) redirect("/login");
  try {
    const [user, admin, record] = await Promise.all([
      getUser(token, userId),
      getAdminMe(token),
      getUserRecord(token, userId, tab, search.cursor, search.usage_cursor),
    ]);
    const base = `/users/${userId}`;
    const pagerSearch = { tab, cursor: search.cursor, usage_cursor: search.usage_cursor };
    return (
      <>
        <PageHeader
          back={{ href: "/users", label: "Users" }}
          title={
            <span className="flex items-center gap-4">
              <Avatar name={user.email} size="lg" />
              <span className="min-w-0 break-all">{user.email}</span>
            </span>
          }
          description={
            <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <StatusBadge status={user.disabled ? "disabled" : "active"} />
              <Badge tone={user.email_verified ? "teal" : "warning"} dot>
                {user.email_verified ? "Email verified" : "Email unverified"}
              </Badge>
              <span>
                Joined <Timestamp value={user.created_at} dateOnly />
              </span>
              <span>
                {user.last_activity_at ? (
                  <>
                    Last active <Timestamp value={user.last_activity_at} />
                  </>
                ) : (
                  "No activity yet"
                )}
              </span>
              <IdChip value={user.id} />
            </span>
          }
          actions={
            <UserLifecycleActions
              userId={userId}
              canExport={can(admin.permissions, "users.export")}
              canDelete={can(admin.permissions, "users.delete")}
              canDisable={can(admin.permissions, "users.disable")}
              canEnable={can(admin.permissions, "users.enable")}
              canForceLogout={can(admin.permissions, "users.force_logout")}
              disabled={user.disabled}
            />
          }
        />
        <div className="grid gap-5">
          <StatStrip
            label="Customer activity"
            items={[
              {
                label: "Companies",
                value: formatNumber(user.company_count),
                href: `${base}?tab=companies`,
              },
              {
                label: "People",
                value: formatNumber(user.people_count),
                href: `${base}?tab=people`,
              },
              {
                label: "Outreach",
                value: formatNumber(user.outreach_count),
                href: `${base}?tab=outreach`,
              },
              { label: "Runs", value: formatNumber(user.run_count), href: `${base}?tab=runs` },
            ]}
          />
          <TabLinks
            label="Customer record sections"
            items={TABS.map(([id, label]) => ({
              href: `${base}?tab=${id}`,
              label,
              active: id === tab,
            }))}
          />
          <UserRecord
            content={record.content}
            pager={
              <CursorPager pathname={base} search={pagerSearch} nextCursor={record.nextCursor} />
            }
            usagePager={
              <CursorPager
                pathname={base}
                search={pagerSearch}
                param="usage_cursor"
                nextCursor={record.usageNextCursor}
              />
            }
          />
        </div>
      </>
    );
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 401) redirect("/login");
    if (error instanceof AdminApiError && error.status === 403) return <AccessDenied />;
    if (error instanceof AdminApiError && (error.status === 404 || error.status === 422)) {
      return <RecordNotFound resource="user" listHref="/users" />;
    }
    throw error;
  }
}
