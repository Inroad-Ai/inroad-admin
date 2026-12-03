import type { ReactNode } from "react";

import { Badge } from "@/components/ui/Badge";
import { Detail, DetailList } from "@/components/ui/DetailList";
import { Panel } from "@/components/ui/Panel";
import { humanize } from "@/lib/format";

type Entry = Record<string, unknown>;

function text(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function entries(value: unknown): Entry[] {
  return Array.isArray(value)
    ? value.filter((item): item is Entry => Boolean(item) && typeof item === "object")
    : [];
}

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.map(text).filter((item): item is string => !!item) : [];
}

function period(entry: Entry): string | null {
  const start = text(entry.start_date);
  const end = text(entry.end_date);
  if (start && end) return `${start} – ${end}`;
  return start ?? end;
}

function joined(...parts: unknown[]): string | null {
  const values = parts.map(text).filter(Boolean);
  return values.length ? values.join(" · ") : null;
}

function ExternalLink({ href }: { href: string }) {
  const safe = /^https?:\/\//i.test(href) ? href : `https://${href}`;
  return (
    <a
      href={safe}
      target="_blank"
      rel="noreferrer noopener"
      className="break-all text-signal-teal hover:text-signal-teal-hover"
    >
      {href}
    </a>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line pt-4">
      <h3 className="mb-3 utility-label text-ink-faint">{title}</h3>
      {children}
    </section>
  );
}

function Timeline({
  items,
}: {
  items: { key: string; title: string; detail: string | null; body: string | null }[];
}) {
  return (
    <ol className="grid gap-4">
      {items.map((item) => (
        <li key={item.key} className="grid gap-1">
          <p className="text-sm font-sans-semibold text-ink">{item.title}</p>
          {item.detail ? <p className="text-xs text-ink-muted">{item.detail}</p> : null}
          {item.body ? (
            <p className="whitespace-pre-line text-sm leading-relaxed text-ink-muted">
              {item.body}
            </p>
          ) : null}
        </li>
      ))}
    </ol>
  );
}

/** The parsed resume, in full. Shown only inside the audited profile read. */
export function ResumePanel({ resume }: { resume: Entry | null | undefined }) {
  if (!resume) {
    return (
      <Panel title="Resume" description="What Inroad read from the uploaded resume.">
        <p className="text-sm text-ink-muted">No resume on file.</p>
      </Panel>
    );
  }
  const links = [resume.linkedin_url, resume.github_url, resume.portfolio_url]
    .map(text)
    .filter((link): link is string => !!link);
  const skills = strings(resume.skills);
  const work = entries(resume.work_history);
  const education = entries(resume.education);
  const projects = entries(resume.projects);
  const certificates = entries(resume.certificates);
  const languages = entries(resume.languages);
  const value = (field: unknown) =>
    text(field) ?? <span className="text-ink-faint">Not on resume</span>;

  return (
    <Panel title="Resume" description="What Inroad read from the uploaded resume.">
      <div className="grid gap-5">
        <DetailList>
          <Detail label="Name">{value(resume.full_name)}</Detail>
          <Detail label="Email">{value(resume.email)}</Detail>
          <Detail label="Phone">{value(resume.phone)}</Detail>
          <Detail label="Location">{value(resume.location)}</Detail>
          {links.length ? (
            <Detail label="Links">
              <span className="grid gap-1">
                {links.map((link) => (
                  <ExternalLink key={link} href={link} />
                ))}
              </span>
            </Detail>
          ) : null}
        </DetailList>
        {text(resume.summary) ? (
          <Section title="Summary">
            <p className="whitespace-pre-line text-sm leading-relaxed text-ink">
              {text(resume.summary)}
            </p>
          </Section>
        ) : null}
        {skills.length ? (
          <Section title={`Skills · ${skills.length}`}>
            <span className="flex flex-wrap gap-1.5">
              {skills.map((skill) => (
                <Badge key={skill}>{skill}</Badge>
              ))}
            </span>
          </Section>
        ) : null}
        {work.length ? (
          <Section title="Experience">
            <Timeline
              items={work.map((entry, index) => ({
                key: `work-${index}`,
                title: joined(entry.title, entry.company) ?? "Role",
                detail: period(entry),
                body: text(entry.description),
              }))}
            />
          </Section>
        ) : null}
        {projects.length ? (
          <Section title="Projects">
            <Timeline
              items={projects.map((entry, index) => ({
                key: `project-${index}`,
                title: joined(entry.name, entry.company) ?? "Project",
                detail: joined(entry.url, entry.live_url),
                body: text(entry.description),
              }))}
            />
          </Section>
        ) : null}
        {education.length ? (
          <Section title="Education">
            <Timeline
              items={education.map((entry, index) => ({
                key: `education-${index}`,
                title: joined(entry.degree, entry.field) ?? text(entry.institution) ?? "Study",
                detail: joined(
                  joined(entry.degree, entry.field) ? entry.institution : null,
                  period(entry),
                ),
                body: null,
              }))}
            />
          </Section>
        ) : null}
        {certificates.length || languages.length ? (
          <Section title="Certificates and languages">
            <DetailList>
              {certificates.map((entry, index) => (
                <Detail key={`certificate-${index}`} label={text(entry.name) ?? "Certificate"}>
                  {joined(entry.issuer, entry.date, entry.credential_id) ?? "No details"}
                </Detail>
              ))}
              {languages.map((entry, index) => (
                <Detail key={`language-${index}`} label={text(entry.language) ?? "Language"}>
                  {text(entry.proficiency) ? humanize(text(entry.proficiency)!) : "No level given"}
                </Detail>
              ))}
            </DetailList>
          </Section>
        ) : null}
      </div>
    </Panel>
  );
}
