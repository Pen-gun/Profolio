import { Hero } from "@/features/hero/components/hero";
import { Experience } from "@/features/journey/components/experience";
import { HomelabSection } from "@/features/homelab/components/homelab-section";
import { AuditSection } from "@/features/audit/components/audit-section";
import { WorkSection } from "@/features/projects/components/work-section";
import { StackSection } from "@/features/skills/components/stack-section";
import { Objections } from "@/features/pitch/components/objections";
import { ContactSection } from "@/features/contact/components/contact-section";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Experience />
      <HomelabSection />
      <AuditSection />
      <WorkSection />
      <StackSection />
      <Objections />
      <ContactSection />
    </>
  );
}
