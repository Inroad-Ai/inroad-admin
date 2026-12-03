import type { ReactNode } from "react";

import { ShellFrame } from "@/components/composed/shell/ShellFrame";
import { env } from "@/lib/env";
import type { AdminMe } from "@/lib/types";

export function AdminShell({ admin, children }: { admin: AdminMe; children: ReactNode }) {
  return (
    <ShellFrame admin={admin} envLabel={env.INROAD_ADMIN_ENV_LABEL}>
      {children}
    </ShellFrame>
  );
}
