// Load a Google Font in the browser, only with weights the font supports.
import { familyParam } from "./weights";

const loaded = new Map<string, Promise<void>>();

export function loadFont(family: string, weights: number[] = [400]): Promise<void> {
  const url = `https://fonts.googleapis.com/css2?${familyParam(family, weights)}&display=swap`;
  const existing = loaded.get(url);
  if (existing) return existing;

  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = url;
  const p = new Promise<void>((resolve) => {
    const done = () => resolve();
    link.onload = () => {
      Promise.all(weights.map((w) => document.fonts.load(`${w} 16px "${family}"`))).then(done, done);
    };
    link.onerror = done;
  });
  document.head.appendChild(link);
  loaded.set(url, p);
  return p;
}
