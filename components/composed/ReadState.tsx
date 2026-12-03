import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  AlertCircleIcon,
  DocumentSearchIcon,
  LockIcon,
  PlugIcon,
  SlidersIcon,
} from "@/components/ui/Icons";

function StateBody({
  icon,
  title,
  description,
  actions,
  tone = "neutral",
}: {
  icon: ReactNode;
  title: string;
  description: ReactNode;
  actions?: ReactNode;
  tone?: "neutral" | "warning";
}) {
  return (
    <div className="px-6 py-14 text-center">
      <span
        className={`mx-auto grid h-12 w-12 place-items-center rounded-full ${tone === "warning" ? "bg-warning-subtle text-warning" : "bg-ink/5 text-ink-muted"}`}
      >
        {icon}
      </span>
      <h2 className="mt-4 text-lg font-sans-semibold tracking-heading">{title}</h2>
      <EmptyState className="mx-auto mt-1 max-w-md">{description}</EmptyState>
      {actions ? <div className="mt-5 flex flex-wrap justify-center gap-2">{actions}</div> : null}
    </div>
  );
}

function StateCard(props: Parameters<typeof StateBody>[0]) {
  return (
    <Card as="section" padding="none">
      <StateBody {...props} />
    </Card>
  );
}

export function AccessDenied() {
  return (
    <StateCard
      icon={<LockIcon className="h-5 w-5" />}
      title="Access denied"
      description="Your administrator role cannot view this page. Ask an owner if you need it."
      actions={
        <Button href="/overview" size="sm" variant="quiet">
          Go to overview
        </Button>
      }
    />
  );
}

/** Sits inside a list card, in place of its table. */
export function EmptyReadState({
  resource,
  title,
  description,
  resetHref,
}: {
  resource: string;
  title?: string;
  description?: string;
  resetHref?: string;
}) {
  return (
    <div className="border-t border-line">
      <StateBody
        icon={<DocumentSearchIcon className="h-5 w-5" />}
        title={title ?? `No ${resource} found`}
        description={description ?? `New ${resource} will appear here when they become available.`}
        actions={
          resetHref ? (
            <Button href={resetHref} size="sm" variant="quiet">
              Reset all filters
            </Button>
          ) : null
        }
      />
    </div>
  );
}

export function InvalidFilter({ resetHref }: { resetHref: string }) {
  return (
    <StateCard
      icon={<SlidersIcon className="h-5 w-5" />}
      title="Check the filters"
      description="One or more filter values are not valid. Clear the filters and try again."
      actions={
        <Button href={resetHref} size="sm">
          Clear filters
        </Button>
      }
    />
  );
}

/** A record the API does not know: deleted, or a mistyped link. */
export function RecordNotFound({ resource, listHref }: { resource: string; listHref: string }) {
  return (
    <StateCard
      icon={<DocumentSearchIcon className="h-5 w-5" />}
      title={`This ${resource} does not exist`}
      description="It may have been deleted, or the link may be wrong."
      actions={
        <Button href={listHref} size="sm" variant="quiet">
          Back to the list
        </Button>
      }
    />
  );
}

/** A peer service can be intentionally stopped during local development.
 * Render an operational state instead of surfacing a raw server exception. */
export function ServiceUnavailable({ service, retryHref }: { service: string; retryHref: string }) {
  return (
    <StateCard
      tone="warning"
      icon={<PlugIcon className="h-5 w-5" />}
      title={`${service} is not connected`}
      description={`This page needs the ${service.toLowerCase()} service. Start or restore it, then try again. No customer data was changed.`}
      actions={
        <>
          <Button href={retryHref} size="sm">
            Try again
          </Button>
          <Button href="/health" size="sm" variant="quiet">
            View system health
          </Button>
        </>
      }
    />
  );
}

/** One panel's data is missing while the rest of the page is fine. */
export function PanelUnavailable({ service }: { service: string }) {
  return (
    <div className="flex flex-1 items-start gap-3 rounded-nest bg-warning-subtle p-4 text-sm">
      <span className="mt-0.5 text-warning">
        <AlertCircleIcon />
      </span>
      <p className="text-ink-muted">
        <span className="font-sans-semibold text-warning">{service} data is unavailable.</span> The
        rest of this page is current. Check system health.
      </p>
    </div>
  );
}
