import { Icon, type IconProps } from "./Icon";

/** Icons only the operations console needs. Same 24 grid and stroke as line-icons. */
export function ActivityIcon({ className }: IconProps) {
  return (
    <Icon grid={24} className={className}>
      <path d="M3 12h4l2.5-7 5 14 2.5-7h4" />
    </Icon>
  );
}

export function UsersIcon({ className }: IconProps) {
  return (
    <Icon grid={24} className={className}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.2a6.5 6.5 0 0 1 3.5 5.8" />
    </Icon>
  );
}

export function PulseIcon({ className }: IconProps) {
  return (
    <Icon grid={24} className={className}>
      <path d="M20.5 8.5a5 5 0 0 0-8.5-3 5 5 0 0 0-8.5 3c0 5 5.5 8.5 8.5 11 3-2.5 8.5-6 8.5-11z" />
      <path d="M4 12h4l1.5-3 3 5.5L14 12h6" />
    </Icon>
  );
}

export function RadarIcon({ className }: IconProps) {
  return (
    <Icon grid={24} className={className}>
      <path d="M12 12 18.5 5.5M20.5 9a9 9 0 1 1-5-5.3" />
      <path d="M15.8 13.5a4 4 0 1 1-2.5-5.3" />
    </Icon>
  );
}

export function ShieldIcon({ className }: IconProps) {
  return (
    <Icon grid={24} className={className}>
      <path d="M12 3 20 6v6c0 4.6-3.3 7.7-8 9-4.7-1.3-8-4.4-8-9V6z" />
      <path d="m9 12 2 2 4-4" />
    </Icon>
  );
}

export function HistoryIcon({ className }: IconProps) {
  return (
    <Icon grid={24} className={className}>
      <path d="M3.5 12a8.5 8.5 0 1 0 2.5-6L3.5 8.5M3.5 4v4.5H8M12 7.5V12l3 2" />
    </Icon>
  );
}

export function DownloadIcon({ className }: IconProps) {
  return (
    <Icon grid={24} className={className}>
      <path d="M12 4v11m0 0 4-4m-4 4-4-4M5 19h14" />
    </Icon>
  );
}

export function TrashIcon({ className }: IconProps) {
  return (
    <Icon grid={24} className={className}>
      <path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5" />
    </Icon>
  );
}

export function BanIcon({ className }: IconProps) {
  return (
    <Icon grid={24} className={className}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m6 6 12 12" />
    </Icon>
  );
}
