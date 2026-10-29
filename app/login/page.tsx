import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

type LoginPageProps = { searchParams: Promise<{ error?: string }> };

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { error } = await searchParams;
  return (
    <main className="grid min-h-screen place-items-center p-6">
      <Card className="w-full max-w-md">
        <p className="font-mono text-sm uppercase tracking-utility text-signal-amber">Inroad</p>
        <h1 className="mt-3 text-3xl font-semibold">Admin access</h1>
        <p className="mt-3 text-ink-muted">
          Sign in with an approved Google account. Access is logged and limited by role.
        </p>
        {error ? <p className="mt-4 text-sm text-red-300">Sign-in was refused: {error}</p> : null}
        <a className="mt-7 inline-flex" href="/api/auth/google">
          <Button>Continue with Google</Button>
        </a>
      </Card>
    </main>
  );
}
