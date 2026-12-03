import type { IconComponent } from "@/components/ui/Icons";
import {
  ActivityIcon,
  BuildingIcon,
  HistoryIcon,
  UserIcon,
  UsersIcon,
} from "@/components/ui/Icons";
import { can, type AdminPermission } from "@/lib/permissions";

import { visibleSections } from "./nav";

export type PaletteCommand = {
  group: "Find" | "Pages";
  label: string;
  hint: string;
  href: string;
  icon: IconComponent;
};

const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const FULL_EMAIL = /^\S+@\S+\.\S+$/;

/** Every command is a link to a filtered page. Nothing is searched from the
 * browser, so the palette needs no API access of its own. */
export function paletteCommands(
  query: string,
  permissions: readonly AdminPermission[],
): PaletteCommand[] {
  const term = query.trim();
  const value = encodeURIComponent(term);
  const find = (
    permission: AdminPermission,
    command: Omit<PaletteCommand, "group">,
  ): PaletteCommand[] => (can(permissions, permission) ? [{ group: "Find", ...command }] : []);

  const pages = visibleSections(permissions)
    .flatMap((section) => section.items)
    .filter((item) => `${item.label} ${item.hint}`.toLowerCase().includes(term.toLowerCase()))
    .map(({ label, hint, href, icon }): PaletteCommand => ({
      group: "Pages",
      label,
      hint,
      href,
      icon,
    }));
  if (!term) return pages;

  if (UUID.test(term)) {
    return [
      ...find("runs.read", {
        label: "Open run",
        hint: term,
        href: `/runs/${value}`,
        icon: ActivityIcon,
      }),
      ...find("users.read", {
        label: "Open user",
        hint: term,
        href: `/users/${value}`,
        icon: UserIcon,
      }),
    ];
  }
  if (FULL_EMAIL.test(term)) {
    return [
      ...find("users.read", {
        label: "Find account",
        hint: term,
        href: `/users?q=${value}`,
        icon: UsersIcon,
      }),
      ...find("runs.read", {
        label: "Runs by this customer",
        hint: term,
        href: `/runs?user_email=${value}`,
        icon: ActivityIcon,
      }),
      ...find("audit.read_own", {
        label: "Audit events for this email",
        hint: term,
        href: `/audit?email=${value}`,
        icon: HistoryIcon,
      }),
    ];
  }
  return [
    ...pages,
    ...find("users.read", {
      label: "Find accounts",
      hint: `Email starts with ${term}`,
      href: `/users?q=${value}`,
      icon: UsersIcon,
    }),
    ...find("companies.read", {
      label: "Find companies",
      hint: `Domain starts with ${term}`,
      href: `/companies?q=${value}`,
      icon: BuildingIcon,
    }),
  ];
}
