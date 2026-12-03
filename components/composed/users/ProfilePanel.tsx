import { Detail, DetailList } from "@/components/ui/DetailList";
import { Panel } from "@/components/ui/Panel";
import type { AdminProfile } from "@/lib/admin-record-types";

import { Chips } from "./Chips";
import { ResumePanel } from "./ResumePanel";

export function ProfilePanel({ profile }: { profile: AdminProfile }) {
  const text = (value?: string | null) =>
    value || <span className="text-ink-faint">Not provided</span>;
  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <Panel title="Personal information" description="As the customer entered it.">
        <DetailList>
          <Detail label="First name">{text(profile.first_name)}</Detail>
          <Detail label="Last name">{text(profile.last_name)}</Detail>
          <Detail label="Email">{text(profile.email)}</Detail>
          <Detail label="Phone">{text(profile.phone)}</Detail>
          <Detail label="Location">{text(profile.location)}</Detail>
          <Detail label="Resume">{profile.has_resume ? "On file, shown below" : text(null)}</Detail>
        </DetailList>
      </Panel>
      <Panel title="Career direction" description="What the customer asked Inroad to find.">
        <DetailList columns={1}>
          <Detail label="Target roles">
            <Chips values={profile.target_roles} />
          </Detail>
          <Detail label="Work preference">
            <Chips values={profile.work_preference} />
          </Detail>
        </DetailList>
      </Panel>
      <div className="min-w-0 xl:col-span-2">
        <ResumePanel resume={profile.resume} />
      </div>
    </div>
  );
}
