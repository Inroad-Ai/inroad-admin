import { SegmentedLinks } from "@/components/ui/SegmentedLinks";
import { hrefWith } from "@/lib/hrefs";
import type { AdminStatsRange } from "@/lib/types/stats";

const LABELS: Record<AdminStatsRange, string> = {
  "7d": "7 days",
  "30d": "30 days",
  "90d": "90 days",
};

export function parseRange(value: string | undefined): AdminStatsRange {
  return value && value in LABELS ? (value as AdminStatsRange) : "30d";
}

export function RangeTabs({
  pathname,
  range,
  search = {},
}: {
  pathname: string;
  range: AdminStatsRange;
  search?: Record<string, string | undefined>;
}) {
  return (
    <SegmentedLinks
      label="Time range (UTC)"
      items={(Object.keys(LABELS) as AdminStatsRange[]).map((option) => ({
        href: hrefWith(pathname, search, { range: option }),
        label: LABELS[option],
        active: option === range,
      }))}
    />
  );
}
