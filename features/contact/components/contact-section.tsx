"use client";

import { CheckIcon, CopyIcon, DownloadIcon, MailIcon } from "lucide-react";
import { FaGithub, FaGitlab, FaLinkedin } from "react-icons/fa6";
import { toast } from "sonner";

import { site } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { LeadText } from "@/components/lead-text";
import { StatusDot } from "@/components/status-dot";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { Magnetic } from "@/features/motion/components/magnetic";
import { getStage } from "@/features/journey/data/stages";
import { layerIndex, layerLabel, layers } from "@/features/story/data/layers";
import { ending } from "../data/ending";
import { Education } from "./education";

const socials = [
  { label: "GitHub", href: site.links.github, icon: FaGithub },
  { label: "GitLab", href: site.links.gitlab, icon: FaGitlab },
  { label: "LinkedIn", href: site.links.linkedin, icon: FaLinkedin },
];

/** Pre-filled subject: one less decision for the person writing. */
const mailtoHref = `mailto:${site.email}?subject=${encodeURIComponent("DevOps / DevSecOps role")}`;

/**
 * Chapter 6, the ending. The one layer I haven't reached is left open on purpose:
 * an unfinished story is the one people remember (the Zeigarnik effect), and the
 * reader's team is the obvious place to finish it.
 */
export function ContactSection() {
  const { copied, copy } = useCopyToClipboard();
  const next = getStage("scale");
  const cluster = layers[layerIndex(next.layer)];

  async function handleCopy() {
    const ok = await copy(site.email);
    if (ok) toast.success("Email copied");
    else toast.error(`Couldn't copy automatically. The address is ${site.email}`);
  }

  return (
    <section id="contact" data-story={layerLabel(next.layer)} data-scene-layer={next.layer} aria-labelledby="contact-title" className="border-t border-border">
      <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        {/* The unreached layer, drawn dashed like it is in the strata */}
        <div data-reveal className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div>
            <p className="kicker">{ending.kicker}</p>
            <p className="mt-4 font-display text-3xl leading-tight font-semibold sm:text-4xl">{ending.openTitle}</p>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">{ending.openIntro}</p>
          </div>
          <div className="self-end border border-dashed border-queued p-5 sm:p-6">
            <p className="flex items-baseline justify-between gap-4">
              <span className="font-display text-xl font-semibold">
                <span className="mr-3 font-mono text-xs font-normal text-muted-foreground">
                  {String(layerIndex(next.layer) + 1).padStart(2, "0")}
                </span>
                {cluster.name}
              </span>
              <span className="font-mono text-xs text-learning">learning now</span>
            </p>
            <ul className="mt-4 space-y-2 text-muted-foreground">
              {next.did.map((item) => (
                <li key={item}>
                  <LeadText text={item} />
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-24 max-w-3xl border-t border-border pt-16">
          <p className="flex items-start gap-2.5 text-sm text-muted-foreground">
            <StatusDot status="running" pulse className="mt-1.5" />
            <span>{site.availability}</span>
          </p>
          <h2 id="contact-title" className="mt-6 text-5xl leading-[1.02] font-bold sm:text-6xl">
            {ending.title}
          </h2>
          <p className="mt-6 text-xl leading-relaxed">{ending.body}</p>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Magnetic>
              <Button asChild size="lg" variant="accent" className="h-14 px-8 text-base">
                <a href={mailtoHref} data-cursor="write">
                  <MailIcon aria-hidden />
                  Email me
                </a>
              </Button>
            </Magnetic>
            <Magnetic strength={0.2}>
              <Button size="lg" variant="outline" className="h-14" onClick={handleCopy} data-cursor="copy">
                {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
                {copied ? "Email copied" : "Copy email"}
              </Button>
            </Magnetic>
            {site.resumeUrl && (
              <Button asChild size="lg" variant="outline" className="h-14">
                <a href={site.resumeUrl} download>
                  <DownloadIcon aria-hidden />
                  Download resume
                </a>
              </Button>
            )}
          </div>
          <p className="mt-3 font-mono text-sm text-muted-foreground">{site.email}</p>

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

          <p className="narrator mt-14 text-2xl leading-snug text-muted-foreground">{ending.signoff}</p>
        </div>

        <div className="mt-20 border-t border-border pt-10">
          <Education />
        </div>
      </div>
    </section>
  );
}
