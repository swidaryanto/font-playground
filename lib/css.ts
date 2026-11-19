import type { Level } from "./types";
import { familyParam, weightsInUse } from "./weights";

const em = (tracking: number) => `${+(tracking / 100).toFixed(3)}em`;

export function levelsToCss(levels: Level[]): string {
  const params = [...weightsInUse(levels)].map(([f, ws]) => familyParam(f, ws));
  const imp = `@import url("https://fonts.googleapis.com/css2?${params.join("&")}&display=swap");`;
  const rules = levels.map((l) =>
    [
      `/* ${l.name} */`,
      `${l.selector} {`,
      `  font-family: "${l.family}", ${l.fallback};`,
      `  font-weight: ${l.weight};`,
      `  font-size: ${l.size}px;`,
      `  line-height: ${l.leading};`,
      `  letter-spacing: ${em(l.tracking)};`,
      `  text-align: ${l.align};`,
      ...(l.uppercase ? ["  text-transform: uppercase;"] : []),
      `}`,
    ].join("\n")
  );
  return [imp, ...rules].join("\n\n");
}
