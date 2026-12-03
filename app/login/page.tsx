import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Logo } from "@/components/ui/Logo";
import { Notice } from "@/components/ui/Notice";

type LoginPageProps = { searchParams: Promise<{ error?: string }> };

// Only known codes are explained. The parameter is never echoed: anyone can
// put text in a link.
const ERRORS: Record<string, string> = {
  admin_not_allowed: "This Google account is not approved for the admin console.",
  exchange_failed: "The sign-in could not be completed. Try again.",
  invalid_callback: "The sign-in link was incomplete. Try again.",
  access_denied: "Google sign-in was cancelled.",
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { error } = await searchParams;
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden p-6">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -right-1/4 -top-1/3 h-2/3 w-2/3 bg-glow-teal blur-3xl" />
        <div className="absolute -bottom-1/3 left-0 h-1/2 w-1/2 bg-glow-ember blur-3xl" />
      </div>
      <Card className="relative w-full max-w-md" padding="lg">
        <Logo />
        <h1 className="mt-8 font-display text-3xl font-sans-semibold tracking-display">
          Admin console
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Sign in with an approved Google account. Access is limited by role, and everything you do
          is recorded.
        </p>
        {error ? (
          <Notice boxed className="mt-5">
            {ERRORS[error] ?? "Sign-in was refused. Try again, or ask an owner for access."}
          </Notice>
        ) : null}
        <Button href="/api/auth/google" prefetch={false} className="mt-6 w-full">
          Continue with Google
        </Button>
      </Card>
    </main>
  );
}
