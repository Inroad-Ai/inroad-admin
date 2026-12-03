import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center p-6">
      <section className="text-center">
        <Logo variant="mark" className="mx-auto" />
        <h1 className="mt-6 font-display text-3xl font-sans-semibold tracking-display">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-ink-muted">The link may be wrong, or the page has moved.</p>
        <Button className="mt-6" size="sm" href="/overview">
          Go to overview
        </Button>
      </section>
    </main>
  );
}
