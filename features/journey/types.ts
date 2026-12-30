import type { Layer } from "@/features/story/data/layers";

export type Job = {
  /** The layer of the stack this job covers: where a click on it in the hero lands */
  layer: Layer["id"];
  title: string;
  org: string;
  place?: string;
  dates: string;
  did: string[];
};
