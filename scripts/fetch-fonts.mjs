// Download the Fontsource list of Google Fonts and save a small JSON file.
import { writeFile } from "node:fs/promises";
const res = await fetch("https://api.fontsource.org/v1/fonts?type=google");
if (!res.ok) throw new Error(`Fontsource API error: ${res.status}`);
const items = await res.json();
const fonts = items.map((f) => ({ family: f.family, category: f.category, weights: f.weights }));
await writeFile("lib/fonts.json", JSON.stringify(fonts));
console.log(`Saved ${fonts.length} fonts to lib/fonts.json`);
