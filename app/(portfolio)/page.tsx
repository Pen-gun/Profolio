import { Hero } from "@/features/homelab/components/hero";
import { Journey } from "@/features/journey/components/journey";
import { WorkSection } from "@/features/projects/components/work-section";
import { StackSection } from "@/features/skills/components/stack-section";
import { ContactSection } from "@/features/contact/components/contact-section";

/** The story, top to bottom: now, how I got here, the evidence, the tools, what's next. */
export default function HomePage() {
  return (
    <>
      <Hero />
      <Journey />
      <WorkSection />
      <StackSection />
      <ContactSection />
    </>
  );
}
