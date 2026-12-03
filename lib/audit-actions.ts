import { humanize } from "@/lib/format";

/** Plain-language copy for every audit action the API writes, old ones
 * included: past events must stay readable. */
export const AUDIT_ACTIONS: Record<string, { title: string; description: string }> = {
  "admin.login_refused": {
    title: "Administrator sign-in refused",
    description: "A Google account was not permitted to access the admin console.",
  },
  "admin.login_code_issued": {
    title: "Login code issued",
    description: "A short-lived administrator login code was created.",
  },
  "admin.login_succeeded": {
    title: "Administrator signed in",
    description: "A new authenticated admin session was established.",
  },
  "admin.logout": {
    title: "Administrator signed out",
    description: "The administrator session was ended.",
  },
  "users.view": {
    title: "Customer record viewed",
    description: "An administrator opened customer account information.",
  },
  "users.reveal_pii": {
    title: "Protected customer data revealed",
    description: "Previously protected customer information was accessed for support work.",
  },
  "users.force_logout": {
    title: "Customer sessions revoked",
    description: "All active customer refresh sessions were invalidated.",
  },
  "users.mark_verified": {
    title: "Customer marked verified",
    description: "The customer's email was marked verified. This action has since been removed.",
  },
  "intel.rebuild_feed": {
    title: "Opportunity feed rebuilt",
    description: "A customer's feed was rebuilt. This action has since been removed.",
  },
  "users.disable": {
    title: "Customer account disabled",
    description: "The customer was blocked from accessing the product.",
  },
  "users.enable": {
    title: "Customer account enabled",
    description: "Access to the customer account was restored.",
  },
  "users.export": {
    title: "Customer data export requested",
    description: "A one-time customer data report was queued.",
  },
  "users.delete": {
    title: "Customer deletion requested",
    description: "Permanent account deletion was queued or processed.",
  },
  "companies.view": {
    title: "Company record viewed",
    description: "An administrator reviewed company research information.",
  },
  "companies.rerun_research": {
    title: "Company research restarted",
    description: "A fresh company research operation was requested.",
  },
  "runs.view": {
    title: "Run history viewed",
    description: "An administrator reviewed pipeline execution history.",
  },
  "runs.retry": {
    title: "Pipeline run retried",
    description: "A failed pipeline operation was queued again.",
  },
  "runs.cancel": {
    title: "Pipeline run cancelled",
    description: "An active pipeline operation was stopped.",
  },
  "failures.view": {
    title: "Failure queue viewed",
    description: "An administrator reviewed failed system operations.",
  },
  "sourcing.view": {
    title: "Sourcing operations viewed",
    description: "Sourcing statistics or source health was reviewed.",
  },
  "sourcing.pause_source": {
    title: "Sourcing source paused",
    description: "Automatic collection from a source was suspended.",
  },
  "sourcing.resume_source": {
    title: "Sourcing source resumed",
    description: "Automatic collection from a source was restored.",
  },
  "sourcing.trigger_scan": {
    title: "Source scan triggered",
    description: "An administrator requested an immediate source scan.",
  },
  "intel.view": {
    title: "Intelligence operations viewed",
    description: "Intelligence statistics or feed data was reviewed.",
  },
  "audit.view": {
    title: "Audit trail viewed",
    description: "An administrator accessed this immutable activity history.",
  },
  "admins.invite": {
    title: "Administrator invited",
    description: "A new administrator identity was provisioned.",
  },
  "admins.update": {
    title: "Administrator access updated",
    description: "An administrator role or account status was changed.",
  },
};

export function auditCopy(action: string) {
  return (
    AUDIT_ACTIONS[action] ?? {
      title: humanize(action),
      description: "A privileged administrative operation was recorded.",
    }
  );
}
