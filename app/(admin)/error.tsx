"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { AlertCircleIcon } from "@/components/ui/Icons";

export default function AdminRouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Admin route render failed", error);
  }, [error]);

  return (
    <Card as="section" padding="none" className="px-6 py-14 text-center">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-error-subtle text-error">
        <AlertCircleIcon className="h-5 w-5" />
      </span>
      <h1 className="mt-4 text-lg font-sans-semibold tracking-heading">This page could not load</h1>
      <p className="mx-auto mt-1 max-w-md text-sm text-ink-muted">
        The admin API did not answer as expected. Try again, or check system health.
      </p>
      {error.digest ? (
        <p className="mt-3 font-mono text-xs text-ink-faint">Support ID: {error.digest}</p>
      ) : null}
      <div className="mt-5 flex justify-center gap-2">
        <Button size="sm" onClick={reset} type="button">
          Try again
        </Button>
        <Button size="sm" variant="quiet" href="/health">
          System health
        </Button>
      </div>
    </Card>
  );
}
