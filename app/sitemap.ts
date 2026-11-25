import type { MetadataRoute } from "next";

import { site } from "@/lib/site";
import { projects } from "@/features/projects/data/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, priority: 1 },
    ...projects.map((p) => ({ url: `${site.url}/projects/${p.slug}`, priority: 0.7 })),
  ];
}
