import { Hero } from "@/features/hero/components/hero";
import { Descent } from "@/features/journey/components/descent";
import { HomelabSection } from "@/features/homelab/components/homelab-section";
import { AuditSection } from "@/features/audit/components/audit-section";
import { WorkSection } from "@/features/projects/components/work-section";
import { StackSection } from "@/features/skills/components/stack-section";
import { ContactSection } from "@/features/contact/components/contact-section";
import { Objections } from "@/features/pitch/components/objections";
import { WhatYouGet } from "@/features/pitch/components/what-you-get";

/**
 * One story, top to bottom (docs/STORY_PLAN.md):
 * prologue, the descent through the stack, the homelab (the peak), the audit (the turn),
 * what it means for you, the receipts, the toolbelt, fair questions, and the unwritten next chapter.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <Descent />
      <HomelabSection />
      <AuditSection />
      <WhatYouGet />
      <WorkSection />
      <StackSection />
      <Objections />
      <ContactSection />
    </>
  );
}
