import { HomelabConsole } from "./homelab-console";

/** Proof you can click: the first thing after the promise. */
export function HomelabSection() {
  return (
    <section id="homelab" aria-labelledby="homelab-title" className="border-t border-border bg-surface/60">
      <div className="mx-auto grid max-w-6xl items-start gap-12 px-4 py-24 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div className="max-w-xl lg:sticky lg:top-28">
          <h2 id="homelab-title" className="text-3xl leading-tight font-semibold sm:text-4xl">
            Don&apos;t take my word for it. Inspect my production server.
          </h2>
          <p className="mt-5 text-lg">
            A server in my home runs two live web apps, a database, network-wide DNS filtering and a password
            manager. The public reaches it through a Cloudflare Tunnel and I reach it through Tailscale, so it has
            no inbound ports open to the internet.
          </p>
          <p className="mt-4 text-muted-foreground">
            Pick a container to see how a request reaches it, and the security decision behind it.
          </p>
        </div>
        <HomelabConsole />
      </div>
    </section>
  );
}
