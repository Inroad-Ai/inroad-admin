import Link from "next/link";
import { redirect } from "next/navigation";

import { AccessDenied, EmptyReadState, KeyValueList } from "@/components/composed/ReadState";
import { CursorPager } from "@/components/composed/CursorPager";
import { RevealField } from "@/components/composed/RevealField";
import { UserLifecycleActions } from "@/components/composed/UserLifecycleActions";
import { Card } from "@/components/ui/Card";
import { Timestamp } from "@/components/ui/Timestamp";
import { AdminApiError, getAdminMe } from "@/lib/api/admin";
import {
  getAudit,
  getUser,
  getUserProfile,
  getUserRuns,
  getUserTab,
  type AdminLLMAssignmentPage,
} from "@/lib/api/phase1";
import { getAdminSessionToken } from "@/lib/auth/session";
import { can } from "@/lib/permissions";

const tabs = [
  "profile",
  "companies",
  "people",
  "outreach",
  "runs",
  "connections",
  "llm",
  "notifications",
  "audit",
  "feed",
] as const;
type Tab = (typeof tabs)[number];
type TabContent = {
  items: Record<string, unknown>[];
  nextCursor?: string | null;
  usageNextCursor?: string | null;
  llm?: AdminLLMAssignmentPage;
};

export default async function UserDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ userId: string }>;
  searchParams: Promise<{ tab?: string; cursor?: string; usage_cursor?: string }>;
}) {
  const [{ userId }, { tab: selected, cursor, usage_cursor: usageCursor }] = await Promise.all([
    params,
    searchParams,
  ]);
  const tab: Tab = tabs.includes(selected as Tab) ? (selected as Tab) : "profile";
  const token = await getAdminSessionToken();
  if (!token) return null;
  try {
    const [user, admin] = await Promise.all([getUser(token, userId), getAdminMe(token)]);
    const content = await getTabContent(token, userId, tab, cursor, usageCursor);
    const canRevealPii = can(admin.permissions, "users.reveal_pii");
    // Draft choices are only needed by the reveal dialog. Fetch them only on
    // the Outreach tab, after the API has confirmed this admin may reveal PII.
    // This prevents every user-detail visit from creating an unnecessary
    // cross-user outreach read and audit event.
    const outreach = canRevealPii && tab === "outreach" ? content : undefined;
    return (
      <section>
        <Link href="/users" className="text-sm underline text-ink-muted">
          Back to users
        </Link>
        <h1 className="mt-3 text-3xl font-semibold">{user.email.masked}</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Created <Timestamp value={user.created_at} />
        </p>
        {canRevealPii ? (
          <RevealField
            userId={userId}
            outreach={(outreach?.items || []).map((item) => ({
              id: String(item.id),
              subject: typeof item.subject === "string" ? item.subject : null,
            }))}
          />
        ) : null}
        <UserLifecycleActions
          userId={userId}
          canExport={can(admin.permissions, "users.export")}
          canDelete={can(admin.permissions, "users.delete")}
          canDisable={can(admin.permissions, "users.disable")}
          canEnable={can(admin.permissions, "users.enable")}
          canForceLogout={can(admin.permissions, "users.force_logout")}
          canMarkVerified={can(admin.permissions, "users.mark_verified")}
          canRebuildFeed={can(admin.permissions, "intel.rebuild_feed")}
          disabled={user.disabled}
        />
        <nav className="mt-6 flex flex-wrap gap-3 text-sm">
          {tabs.map((item) => (
            <Link
              key={item}
              href={`/users/${userId}?tab=${item}`}
              className={item === tab ? "font-semibold underline" : "text-ink-muted"}
            >
              {item}
            </Link>
          ))}
        </nav>
        <Card className="mt-5 p-5">
          {tab === "feed" ? (
            <EmptyReadState resource="feed (available in Phase 3)" />
          ) : tab === "llm" && content.llm ? (
            <LLMTabContent
              page={content.llm}
              userId={userId}
              assignmentCursor={cursor}
              usageCursor={usageCursor}
            />
          ) : content.items.length ? (
            <KeyValueList items={content.items} />
          ) : (
            <EmptyReadState resource={tab} />
          )}
        </Card>
        <CursorPager
          pathname={`/users/${userId}`}
          search={{ tab, cursor, usage_cursor: usageCursor }}
          nextCursor={content.nextCursor}
        />
      </section>
    );
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 401) redirect("/login");
    if (error instanceof AdminApiError && error.status === 403) return <AccessDenied />;
    throw error;
  }
}

async function getTabContent(
  token: string,
  userId: string,
  tab: Tab,
  cursor?: string,
  usageCursor?: string,
): Promise<TabContent> {
  if (tab === "profile") {
    const profile = await getUserProfile(token, userId);
    return { items: [profile as Record<string, unknown>] };
  }
  if (tab === "runs") {
    const page = await getUserRuns(token, userId, cursor);
    return { items: page.items as Record<string, unknown>[], nextCursor: page.next_cursor };
  }
  if (tab === "audit") {
    const page = await getAudit(token, { cursor, target_user_id: userId });
    return { items: page.items as Record<string, unknown>[], nextCursor: page.next_cursor };
  }
  if (tab === "feed") return { items: [] };
  if (tab === "llm") {
    const page = (await getUserTab(
      token,
      userId,
      tab,
      cursor,
      usageCursor,
    )) as AdminLLMAssignmentPage;
    return {
      items: page.items as Record<string, unknown>[],
      nextCursor: page.next_cursor,
      usageNextCursor: page.recent_usage_next_cursor,
      llm: page,
    };
  }
  const page = await getUserTab(token, userId, tab, cursor);
  return { items: page.items as Record<string, unknown>[], nextCursor: page.next_cursor };
}

function LLMTabContent({
  page,
  userId,
  assignmentCursor,
  usageCursor,
}: {
  page: AdminLLMAssignmentPage;
  userId: string;
  assignmentCursor?: string;
  usageCursor?: string;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Assignments</h2>
        {page.items.length ? (
          <KeyValueList items={page.items as Record<string, unknown>[]} />
        ) : (
          <EmptyReadState resource="LLM assignments" />
        )}
      </div>
      <div>
        <h2 className="text-lg font-semibold">Usage totals</h2>
        <KeyValueList items={[page.usage_totals as Record<string, unknown>]} />
      </div>
      <div>
        <h2 className="text-lg font-semibold">Recent usage</h2>
        {page.recent_usage.length ? (
          <KeyValueList items={page.recent_usage as Record<string, unknown>[]} />
        ) : (
          <EmptyReadState resource="recent LLM usage" />
        )}
        <UsageCursorPager
          userId={userId}
          assignmentCursor={assignmentCursor}
          usageCursor={usageCursor}
          nextCursor={page.recent_usage_next_cursor}
        />
      </div>
    </div>
  );
}

function UsageCursorPager({
  userId,
  assignmentCursor,
  usageCursor,
  nextCursor,
}: {
  userId: string;
  assignmentCursor?: string;
  usageCursor?: string;
  nextCursor?: string | null;
}) {
  if (!usageCursor && !nextCursor) return null;
  const params = new URLSearchParams({ tab: "llm" });
  if (assignmentCursor) params.set("cursor", assignmentCursor);
  const firstHref = `/users/${userId}?${params.toString()}`;
  if (nextCursor) params.set("usage_cursor", nextCursor);
  return (
    <div className="mt-4 flex justify-end gap-3">
      {usageCursor ? (
        <Link className="text-sm underline text-ink-muted" href={firstHref}>
          First usage page
        </Link>
      ) : null}
      {nextCursor ? (
        <Link className="text-sm underline" href={`/users/${userId}?${params.toString()}`}>
          Next usage page
        </Link>
      ) : null}
    </div>
  );
}
