import { Hero } from "@/features/homelab/components/hero";
import { Journey } from "@/features/journey/components/journey";
import { WorkSection } from "@/features/projects/components/work-section";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Journey />
      <WorkSection />
    </>
  );
}
