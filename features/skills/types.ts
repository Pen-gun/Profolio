export type SkillStatus = "production" | "learning";

export type Tool = { name: string; status: SkillStatus };

export type SkillArea = {
  area: string;
  tools: Tool[];
};
