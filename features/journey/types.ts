export type StageStatus = "passed" | "running" | "queued";

export type PipelineStage = {
  /** CI job name: build, test, package... */
  job: string;
  status: StageStatus;
  title: string;
  org: string;
  place?: string;
  dates: string;
  did: string[];
  /** One sentence: what this stage taught me */
  lesson: string;
};
