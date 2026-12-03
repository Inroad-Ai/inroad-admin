import "server-only";

import type { UserRecordContent, UserTab } from "@/components/composed/users/UserRecord";
import { AdminApiError } from "@/lib/api/admin";
import { getAudit } from "@/lib/api/audit";
import {
  getUserProfile,
  getUserRuns,
  getUserTab,
  type AdminCompanyPage,
  type AdminConnectionPage,
  type AdminLLMAssignmentPage,
  type AdminNotificationPage,
  type AdminOutreachPage,
  type AdminPersonPage,
} from "@/lib/api/users";
import { getIntelFeed } from "@/lib/api/intelligence";

export type UserRecordPage = {
  content: UserRecordContent;
  nextCursor?: string | null;
  usageNextCursor?: string | null;
};

/** Loads only the open tab: a record view is audited, so nothing is read
 * that is not shown. */
export async function getUserRecord(
  token: string,
  userId: string,
  tab: UserTab,
  cursor?: string,
  usageCursor?: string,
): Promise<UserRecordPage> {
  switch (tab) {
    case "profile":
      return { content: { tab, profile: await getUserProfile(token, userId) } };
    case "runs": {
      const page = await getUserRuns(token, userId, cursor);
      return { content: { tab, items: page.items }, nextCursor: page.next_cursor };
    }
    case "audit": {
      const page = await getAudit(token, { cursor, target_user_id: userId });
      return { content: { tab, items: page.items }, nextCursor: page.next_cursor };
    }
    case "feed":
      try {
        return { content: { tab, feed: await getIntelFeed(token, userId) } };
      } catch (error) {
        if (error instanceof AdminApiError && error.status === 503) {
          return { content: { tab, feed: null } };
        }
        throw error;
      }
    case "llm": {
      const page = (await getUserTab(
        token,
        userId,
        tab,
        cursor,
        usageCursor,
      )) as AdminLLMAssignmentPage;
      return {
        content: { tab, page },
        nextCursor: page.next_cursor,
        usageNextCursor: page.recent_usage_next_cursor,
      };
    }
    case "companies": {
      const page = (await getUserTab(token, userId, tab, cursor)) as AdminCompanyPage;
      return { content: { tab, items: page.items }, nextCursor: page.next_cursor };
    }
    case "people": {
      const page = (await getUserTab(token, userId, tab, cursor)) as AdminPersonPage;
      return { content: { tab, items: page.items }, nextCursor: page.next_cursor };
    }
    case "outreach": {
      const page = (await getUserTab(token, userId, tab, cursor)) as AdminOutreachPage;
      return { content: { tab, items: page.items }, nextCursor: page.next_cursor };
    }
    case "connections": {
      const page = (await getUserTab(token, userId, tab, cursor)) as AdminConnectionPage;
      return { content: { tab, items: page.items }, nextCursor: page.next_cursor };
    }
    case "notifications": {
      const page = (await getUserTab(token, userId, tab, cursor)) as AdminNotificationPage;
      return { content: { tab, items: page.items }, nextCursor: page.next_cursor };
    }
  }
}
