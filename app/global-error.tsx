"use client";

import { useEffect } from "react";

export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    // The digest is framework-generated and safe to provide to support. Do
    // not render a stack trace, token, request body, or API response here.
    console.error("Admin page render failed", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="grid min-h-screen place-items-center bg-paper p-6 text-ink">
        <main className="max-w-md text-center">
          <h1 className="text-2xl font-semibold">Something went wrong</h1>
          <p className="mt-3 text-ink-muted">Reload the page or sign in again.</p>
          {error.digest ? (
            <p className="mt-4 font-mono text-xs text-ink-muted">Support ID: {error.digest}</p>
          ) : null}
        </main>
      </body>
    </html>
  );
}
