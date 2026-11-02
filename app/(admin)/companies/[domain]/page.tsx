import { getCompany } from "@/lib/api/phase3";
import { CompanyActions } from "@/components/composed/CompanyActions";
import { getAdminMe } from "@/lib/api/admin";
import { getAdminSessionToken } from "@/lib/auth/session";
import { can } from "@/lib/permissions";

export default async function CompanyDetailPage({
  params,
}: {
  params: Promise<{ domain: string }>;
}) {
  const { domain } = await params;
  const token = await getAdminSessionToken();
  const [company, admin] = await Promise.all([getCompany(token!, domain), getAdminMe(token!)]);
  return (
    <section>
      <p className="eyebrow">Company operations</p>
      <h1>{company.domain}</h1>
      {can(admin.permissions, "companies.rerun_research") ? (
        <CompanyActions domain={company.domain} />
      ) : null}
      <dl className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-card border border-line p-4">
          <dt>Saved by users</dt>
          <dd className="text-2xl font-semibold">{company.saved_by_count}</dd>
        </div>
        <div className="rounded-card border border-line p-4">
          <dt>Last research</dt>
          <dd>
            {company.last_research_at
              ? new Date(company.last_research_at).toLocaleString()
              : "No run"}
          </dd>
        </div>
      </dl>
      <pre className="mt-6 overflow-auto rounded-card border border-line bg-surface-raised p-4 text-xs">
        {JSON.stringify(company.sourcing, null, 2)}
      </pre>
    </section>
  );
}
