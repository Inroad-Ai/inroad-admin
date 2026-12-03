import Link from "next/link";

import { Badge } from "@/components/ui/Badge";
import { Logo } from "@/components/ui/Logo";

export function ShellBrand({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link
      href="/overview"
      aria-label="Inroad Admin, overview"
      onClick={onNavigate}
      className="inline-flex items-center gap-2.5"
    >
      <Logo />
      <Badge>Admin</Badge>
    </Link>
  );
}
