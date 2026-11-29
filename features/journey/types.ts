import type { Layer } from "@/features/story/data/layers";

export type StageStatus = "passed" | "running" | "queued";

export type PipelineStage = {
  /** CI job name: build, test, package... */
  job: string;
  /** The deepest layer of the stack this stage reached */
  layer: Layer["id"];
  status: StageStatus;
  title: string;
  org: string;
  place?: string;
  dates: string;
  did: string[];
  /** One sentence: what this stage taught me */
  lesson: string;
};
