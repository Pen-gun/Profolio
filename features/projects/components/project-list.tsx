"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { categoryLabel, projects } from "../data/projects";
import type { ProjectCategory } from "../types";
import { ProjectRow } from "./project-row";

const categories: ProjectCategory[] = ["devops", "fullstack"];

export function ProjectList() {
  return (
    <Tabs defaultValue="devops">
      <TabsList aria-label="Project type">
        {categories.map((c) => (
          <TabsTrigger key={c} value={c}>
            {categoryLabel[c]}
          </TabsTrigger>
        ))}
      </TabsList>
      {categories.map((c) => (
        <TabsContent key={c} value={c}>
          <ul className="divide-y divide-border border-y border-border">
            {projects
              .filter((p) => p.category === c)
              .map((p) => (
                <ProjectRow key={p.slug} project={p} />
              ))}
          </ul>
        </TabsContent>
      ))}
    </Tabs>
  );
}
