import type { Font } from "./types";

// Well-known text faces, in order of preference.
const SERIF_TEXT = ["Source Serif 4", "Newsreader", "Literata", "Lora", "Merriweather", "Crimson Pro", "EB Garamond", "Libre Baskerville"];
const SANS_TEXT = ["Inter", "Libre Franklin", "IBM Plex Sans", "Work Sans", "DM Sans", "Source Sans 3", "Public Sans"];

const note: Record<string, string> = {
  "Source Serif 4": "Serif · sturdy, built for screens",
  Newsreader: "Serif · narrower, more contrast",
  Literata: "Serif · warm, long-form reading",
  Lora: "Serif · soft curves, calligraphic",
  Merriweather: "Serif · large x-height",
  Inter: "Sans · neutral, for UI-heavy pages",
  "Libre Franklin": "Sans · classic grotesque",
  "IBM Plex Sans": "Sans · technical, open shapes",
  "Work Sans": "Sans · friendly, slightly wide",
};

export type Suggestion = { family: string; note: string };

export function suggestBodyFonts(heading: Font | undefined, fonts: Font[]): Suggestion[] {
  const has = new Set(fonts.map((f) => f.family));
  const cat = heading?.category ?? "serif";
  let pool: string[];
  if (cat === "serif") pool = [SERIF_TEXT[0], SANS_TEXT[0], SERIF_TEXT[1], SANS_TEXT[1], SERIF_TEXT[2]]; // serif heading: serif + sans text faces
  else if (cat === "sans-serif") pool = [...SERIF_TEXT.slice(0, 3), SANS_TEXT[1]]; // sans heading: serif text faces
  else pool = [SANS_TEXT[0], SERIF_TEXT[0], SERIF_TEXT[3], SANS_TEXT[2]]; // display / handwriting / mono: plain text faces
  return pool
    .filter((f) => has.has(f) && f !== heading?.family)
    .slice(0, 3)
    .map((family) => ({ family, note: note[family] ?? "Text face" }));
}
