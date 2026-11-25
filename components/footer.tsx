import { site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:justify-between sm:px-6">
        <p>
          {site.name}, {site.location}
        </p>
        <p>Built with Next.js, shipped as a Docker image.</p>
      </div>
    </footer>
  );
}
