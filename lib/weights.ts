import rawFonts from "./fonts.json";
import type { Font, Level } from "./types";

export const fonts = (rawFonts as Font[]).filter((f) => f.category !== "icons");
export const byFamily = new Map(fonts.map((f) => [f.family, f]));

export const WEIGHT_NAMES: Record<number, string> = {
  100: "Thin", 200: "Extra Light", 300: "Light", 400: "Regular", 500: "Medium",
  600: "Semibold", 700: "Bold", 800: "Extra Bold", 900: "Black",
};

/** Weights the font actually ships, per Fontsource. Unknown fonts fall back to 400. */
export const weightsOf = (family: string): number[] => {
  const w = byFamily.get(family)?.weights;
  return w && w.length ? [...w].sort((a, b) => a - b) : [400];
};

/** Closest supported weight, preferring the heavier one on a tie. */
export const nearestWeight = (family: string, target: number): number =>
  weightsOf(family).reduce((best, w) => (Math.abs(w - target) < Math.abs(best - target) || (Math.abs(w - target) === Math.abs(best - target) && w > best) ? w : best));

/** Family -> sorted list of weights in use, limited to what each font supports. */
export function weightsInUse(levels: Level[]): Map<string, number[]> {
  const m = new Map<string, Set<number>>();
  for (const l of levels) {
    if (!weightsOf(l.family).includes(l.weight)) continue;
    (m.get(l.family) ?? m.set(l.family, new Set()).get(l.family)!).add(l.weight);
  }
  return new Map([...m].map(([f, s]) => [f, [...s].sort((a, b) => a - b)]));
}

/**
 * One css2 `family=` parameter. A lone 400 is requested without an axis, because
 * css2 defaults to 400. Other weights need `wght@…`: omitting the axis 400s for
 * families that do not ship Regular, including single-weight faces such as Buda.
 */
export function familyParam(family: string, weights: number[]): string {
  const name = family.replace(/ /g, "+");
  const supported = weightsOf(family);
  let ws = weights.filter((w) => supported.includes(w));
  if (ws.length === 0) ws = supported.includes(400) ? [400] : supported;
  if (ws.length === 1 && ws[0] === 400) return `family=${name}`;
  return `family=${name}:wght@${ws.join(";")}`;
}
