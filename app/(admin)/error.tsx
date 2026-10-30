"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/Button";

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
    <section className="mx-auto max-w-lg rounded-card border border-line bg-surface p-6 text-center">
      <h1 className="text-xl font-semibold">This admin view could not load</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Try again. If it keeps failing, contact support.
      </p>
      {error.digest ? (
        <p className="mt-3 font-mono text-xs text-ink-faint">Support ID: {error.digest}</p>
      ) : null}
      <Button className="mt-5" onClick={reset} type="button">
        Try again
      </Button>
    </section>
  );
}
