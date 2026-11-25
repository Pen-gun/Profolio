import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-4 px-4">
      <p className="font-mono text-sm text-muted-foreground">404: no route matched this path</p>
      <h1 className="text-4xl font-semibold">This page isn&apos;t deployed.</h1>
      <p className="text-muted-foreground">The link may be old, or the address has a typo.</p>
      <Link href="/" className="text-accent underline underline-offset-4">Go to the homepage</Link>
    </main>
  );
}
