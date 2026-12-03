import { Hero } from "@/features/hero/components/hero";
import { Descent } from "@/features/journey/components/descent";
import { HomelabSection } from "@/features/homelab/components/homelab-section";
import { AuditSection } from "@/features/audit/components/audit-section";
import { WorkSection } from "@/features/projects/components/work-section";
import { StackSection } from "@/features/skills/components/stack-section";
import { ContactSection } from "@/features/contact/components/contact-section";
import { Objections } from "@/features/pitch/components/objections";
import { WhatYouGet } from "@/features/pitch/components/what-you-get";
import { ChapterCard } from "@/features/story/components/chapter-card";

/**
 * One story, top to bottom (docs/STORY_PLAN.md):
 * prologue, the descent through the stack, the homelab (the peak), the audit (the turn),
 * what it means for you, the receipts, the toolbelt, fair questions, and the unwritten next chapter.
 * Each chapter of the stack opens on a full-screen card (data in features/story/data/chapters.ts).
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <ChapterCard id="pipeline" />
      <Descent />
      <ChapterCard id="homelab" />
      <HomelabSection />
      <ChapterCard id="audit" />
      <AuditSection />
      <WhatYouGet />
      <WorkSection />
      <StackSection />
      <Objections />
      <ChapterCard id="contact" />
      <ContactSection />
    </>
  );
}
