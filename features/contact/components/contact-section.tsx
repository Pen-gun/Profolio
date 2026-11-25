"use client";

import { CheckIcon, CopyIcon, DownloadIcon, MailIcon } from "lucide-react";
import { FaGithub, FaGitlab, FaLinkedin } from "react-icons/fa6";
import { toast } from "sonner";

import { site } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { Education } from "./education";

const socials = [
  { label: "GitHub", href: site.links.github, icon: FaGithub },
  { label: "GitLab", href: site.links.gitlab, icon: FaGitlab },
  { label: "LinkedIn", href: site.links.linkedin, icon: FaLinkedin },
];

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
          <h2 id="contact-title" className="text-4xl leading-tight font-bold sm:text-5xl">
            I want deploys to be boring and breaches to be unlikely.
          </h2>
          <p className="mt-6 text-lg">
            I&apos;m looking for a DevOps or DevSecOps role where I can own the path from commit to production:
            the pipeline, the infrastructure it runs on, and the security review before it ships. If your team ships
            faster than it can secure, I&apos;d like to help.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" variant="accent" onClick={handleCopy}>
              {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
              {copied ? "Email copied" : "Copy email"}
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href={`mailto:${site.email}`}>
                <MailIcon aria-hidden />
                Email me
              </a>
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
