import Link from "next/link";

import { site } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { HomelabConsole } from "./homelab-console";

export function Hero() {
  return (
    <section id="homelab" aria-labelledby="homelab-title" className="mx-auto max-w-6xl px-4 pt-14 pb-24 sm:px-6 lg:pt-20">
      <div className="grid items-start gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div className="max-w-xl lg:sticky lg:top-28">
          <h1 id="homelab-title" className="text-5xl leading-[1.02] font-bold sm:text-6xl lg:text-7xl">
            Eight containers. Zero open ports.
          </h1>
          <p className="mt-6 text-lg">
            I&apos;m {site.name}, a DevOps and DevSecOps engineer in {site.location}. A server in my home runs two
            live web apps, a database, network-wide DNS filtering and a password manager. The public reaches it
            through a Cloudflare Tunnel and I reach it through Tailscale, so the server&apos;s IP is never exposed
            to the internet.
          </p>
          <p className="mt-4 text-muted-foreground">
            Pick a container to see how a request reaches it, and why I set it up that way.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" variant="accent">
              <Link href="#pipeline">Read how I got here</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="#contact">Get in touch</Link>
            </Button>
          </div>
        </div>
        <HomelabConsole />
      </div>
    </section>
  );
}
