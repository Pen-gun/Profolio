import { Hero } from "@/features/hero/components/hero";
import { HomelabSection } from "@/features/homelab/components/homelab-section";
import { Journey } from "@/features/journey/components/journey";
import { WorkSection } from "@/features/projects/components/work-section";
import { StackSection } from "@/features/skills/components/stack-section";
import { ContactSection } from "@/features/contact/components/contact-section";
import { Objections } from "@/features/pitch/components/objections";
import { WhatYouGet } from "@/features/pitch/components/what-you-get";

/** The pitch, top to bottom: your problem, proof I can solve it, how I got here, the evidence, the tools, hire me. */
export default function HomePage() {
  return (
    <>
      <Hero />
      <WhatYouGet />
      <HomelabSection />
      <Journey />
      <WorkSection />
      <StackSection />
      <Objections />
      <ContactSection />
    </>
  );
}
