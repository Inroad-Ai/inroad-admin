import { getCompany } from "@/lib/api/phase3";
import { getAdminSessionToken } from "@/lib/auth/session";

export default async function CompanyDetailPage({
  params,
}: {
  params: Promise<{ domain: string }>;
}) {
  const { domain } = await params;
  const token = await getAdminSessionToken();
  const company = await getCompany(token!, domain);
  return (
    <section>
      <p className="eyebrow">Company operations</p>
      <h1>{company.domain}</h1>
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
