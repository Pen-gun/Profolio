"use client";

import { CheckIcon, CopyIcon, DownloadIcon, MailIcon } from "lucide-react";
import { FaGithub, FaGitlab, FaLinkedin } from "react-icons/fa6";
import { toast } from "sonner";

import { site } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { StatusDot } from "@/components/status-dot";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { Education } from "./education";

const socials = [
  { label: "GitHub", href: site.links.github, icon: FaGithub },
  { label: "GitLab", href: site.links.gitlab, icon: FaGitlab },
  { label: "LinkedIn", href: site.links.linkedin, icon: FaLinkedin },
];

/** Pre-filled subject: one less decision for the person writing. */
const mailtoHref = `mailto:${site.email}?subject=${encodeURIComponent("DevOps / DevSecOps role")}`;

export function ContactSection() {
  const { copied, copy } = useCopyToClipboard();

  async function handleCopy() {
    const ok = await copy(site.email);
    if (ok) toast.success("Email copied");
    else toast.error(`Couldn't copy automatically. The address is ${site.email}`);
  }

  return (
    <section id="contact" aria-labelledby="contact-title" className="border-t border-border">
      <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <div className="max-w-3xl">
          <p className="flex items-start gap-2.5 text-sm text-muted-foreground">
            <StatusDot status="running" pulse className="mt-1.5" />
            <span>{site.availability}</span>
          </p>
          <h2 id="contact-title" className="mt-6 text-5xl leading-[1.02] font-bold sm:text-6xl">
            Let&apos;s make your deploys boring.
          </h2>
          <p className="mt-6 text-xl leading-relaxed">
            I&apos;m looking for a DevOps or DevSecOps role where I own the path from commit to production: the
            pipeline, the infrastructure it runs on, and the security review before it ships.
          </p>
          <p className="mt-4 text-lg text-muted-foreground">
            Tell me what your stack looks like, and I&apos;ll tell you where I&apos;d look first.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" variant="accent" className="h-14 px-8 text-base">
              <a href={mailtoHref}>
                <MailIcon aria-hidden />
                Email me
              </a>
            </Button>
            <Button size="lg" variant="outline" className="h-14" onClick={handleCopy}>
              {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
              {copied ? "Email copied" : "Copy email"}
            </Button>
            {site.resumeUrl && (
              <Button asChild size="lg" variant="outline">
                <a href={site.resumeUrl} download>
                  <DownloadIcon aria-hidden />
                  Download resume
                </a>
              </Button>
            )}
          </div>
          <p className="mt-3 text-sm text-muted-foreground">{site.email}</p>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3" aria-label="Profiles">
            {socials.map(({ label, href, icon: Icon }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-accent">
                  <Icon aria-hidden className="size-5" />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-20 border-t border-border pt-10">
          <Education />
        </div>
      </div>
    </section>
  );
}
