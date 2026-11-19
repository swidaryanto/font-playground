export type LevelId = "eyebrow" | "h1" | "intro" | "meta" | "h2" | "body" | "caption";
export type Align = "left" | "center" | "right" | "justify";
export type Level = {
  id: LevelId; tag: string; name: string; selector: string; fallback: "serif" | "sans-serif" | "monospace";
  family: string; weight: number; size: number; leading: number; tracking: number; align: Align; uppercase?: boolean;
};
export type Block = { key: string; level: LevelId; text: string; multiline: boolean };
export type Font = { family: string; category: string; weights: number[] };
