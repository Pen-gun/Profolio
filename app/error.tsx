"use client";

import { Button } from "@/components/ui/button";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-4 px-4">
      <h1 className="text-4xl font-semibold">This page failed to render.</h1>
      <p className="text-muted-foreground">Reload the section to try again. If it keeps failing, the rest of the site still works.</p>
      <div><Button onClick={reset}>Reload section</Button></div>
    </main>
  );
}
