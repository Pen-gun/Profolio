import { site } from "@/lib/site";

/** Structured data so search engines know who this site is about. */
export function PersonJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    jobTitle: site.role,
    url: site.url,
    address: { "@type": "PostalAddress", addressLocality: "Lalitpur", addressCountry: "NP" },
    sameAs: Object.values(site.links),
    alumniOf: "Academia International College, Tribhuvan University",
  };

  return (
    <script
      type="application/ld+json"
      // Static, trusted data from lib/site.ts; escape "<" so it can't close the tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
