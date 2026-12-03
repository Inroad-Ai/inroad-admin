"use client";

import { useEffect } from "react";

export default function AuthCompletePage() {
  useEffect(() => {
    // This navigation is initiated by the admin origin, so the Strict session
    // cookie set by the callback response is included on the protected route.
    window.location.replace("/overview");
  }, []);

  return (
    <main className="grid min-h-screen place-items-center p-6">
      <p className="text-ink-muted">Completing secure sign-in…</p>
    </main>
  );
}
