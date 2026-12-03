import type { IconComponent } from "@/components/ui/Icons";
import {
  ActivityIcon,
  AlertCircleIcon,
  BuildingIcon,
  GridIcon,
  HistoryIcon,
  PulseIcon,
  RadarIcon,
  ShieldIcon,
  SparkIcon,
  TargetIcon,
  UsersIcon,
} from "@/components/ui/Icons";
import { can, type AdminPermission } from "@/lib/permissions";

export type NavLink = {
  href: string;
  label: string;
  hint: string;
  icon: IconComponent;
  permission: AdminPermission;
};
export type NavSection = { label: string; items: NavLink[] };

/** Grouped by the question an operator is asking, not by backend service. */
const SECTIONS: NavSection[] = [
  {
    label: "Monitor",
    items: [
      {
        href: "/overview",
        label: "Overview",
        hint: "Growth, activation and research",
        icon: GridIcon,
        permission: "stats.read",
      },
      {
        href: "/health",
        label: "System health",
        hint: "Services, workers and queues",
        icon: PulseIcon,
        permission: "health.read",
      },
      {
        href: "/failures",
        label: "Failures",
        hint: "Failed and partial work",
        icon: AlertCircleIcon,
        permission: "runs.read",
      },
    ],
  },
  {
    label: "Customers",
    items: [
      {
        href: "/users",
        label: "Users",
        hint: "Accounts and support records",
        icon: UsersIcon,
        permission: "users.read",
      },
      {
        href: "/companies",
        label: "Companies",
        hint: "Every company users have saved",
        icon: BuildingIcon,
        permission: "companies.read",
      },
    ],
  },
  {
    label: "Operations",
    items: [
      {
        href: "/runs",
        label: "Runs",
        hint: "Pipeline and research history",
        icon: ActivityIcon,
        permission: "runs.read",
      },
      {
        href: "/sourcing",
        label: "Sourcing",
        hint: "Signal sources and fetch outcomes",
        icon: RadarIcon,
        permission: "sourcing.read",
      },
      {
        href: "/intelligence",
        label: "Intelligence",
        hint: "Opportunity feed and matches",
        icon: TargetIcon,
        permission: "intel.read",
      },
      {
        href: "/llm",
        label: "AI usage",
        hint: "Model tokens and Olostep calls",
        icon: SparkIcon,
        permission: "stats.read",
      },
    ],
  },
  {
    label: "Governance",
    items: [
      {
        href: "/audit",
        label: "Audit log",
        hint: "Who did what, and why",
        icon: HistoryIcon,
        permission: "audit.read_own",
      },
      {
        href: "/admins",
        label: "Administrators",
        hint: "Console access and roles",
        icon: ShieldIcon,
        permission: "admins.manage",
      },
    ],
  },
];

export function visibleSections(permissions: readonly AdminPermission[]): NavSection[] {
  return SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) => can(permissions, item.permission)),
  })).filter((section) => section.items.length > 0);
}

export function findLocation(pathname: string) {
  for (const section of SECTIONS) {
    for (const item of section.items) {
      if (pathname === item.href || pathname.startsWith(`${item.href}/`)) {
        return { section: section.label, item };
      }
    }
  }
  return null;
}
