import type { AdminStatsFunnel } from "@/lib/types/stats";
import { FunnelChart } from "@/components/ui/FunnelChart";

export function ActivationFunnel({ funnel }: { funnel: AdminStatsFunnel }) {
  return (
    <FunnelChart
      eyebrow="Activation"
      title="Signup cohort funnel"
      steps={funnel.steps.map((step) => ({
        key: step.key,
        label: step.label,
        users: step.users,
        conversionRate: step.conversion_rate ?? null,
      }))}
    />
  );
}
