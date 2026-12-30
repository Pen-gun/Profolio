"use client";

import { CheckIcon, CopyIcon, DownloadIcon, MailIcon } from "lucide-react";
import { FaGithub, FaGitlab, FaLinkedin } from "react-icons/fa6";
import { toast } from "sonner";

import { site } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/section-heading";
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
      <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20 max-lg:short:py-12 sm:px-6 lg:py-20">
        <SectionHeading
          id="contact"
          title="Contact"
          intro="I'm looking for a DevOps or DevSecOps role, remote or in the Kathmandu Valley, and I can start now. Email is the best way to reach me."
          className="mb-0 lg:mb-0"
        />

        <div className="mt-8 flex lg:mt-10 flex-wrap items-center gap-3">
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
            <Button asChild size="lg" variant="outline" className="h-14">
              <a href={site.resumeUrl} download>
                <DownloadIcon aria-hidden />
                Download resume
              </a>
            </Button>
          )}
        </div>
        <p className="mt-4 text-muted-foreground">{site.email}</p>

        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3" aria-label="Profiles">
          {socials.map(({ label, href, icon: Icon }) => (
            <li key={label}>
              <a href={href} target="_blank" rel="noreferrer" className="tap-target inline-flex items-center gap-2 hover:text-accent">
                <Icon aria-hidden className="size-5" />
                {label}
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-12 border-t border-border pt-8 lg:mt-16 lg:pt-10">
          <Education />
        </div>
      </div>
    </section>
  );
}
