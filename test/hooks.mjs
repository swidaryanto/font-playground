import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);

// Let Node run the app's TypeScript modules directly. Bundlers resolve
// extensionless imports such as "./weights"; Node needs the ".ts" suffix.
// lib/weights.ts also imports fonts.json without an import attribute, which
// Node requires but bundlers add.
export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith(".") && !/\.[a-z]+$/i.test(specifier) && context.parentURL) {
    const candidate = new URL(specifier + ".ts", context.parentURL);
    if (existsSync(candidate)) return nextResolve(candidate.href, context);
  }
  return nextResolve(specifier, context);
}

export async function load(url, context, nextLoad) {
  if (url.endsWith(".json")) {
    return nextLoad(url, { ...context, importAttributes: { type: "json" } });
  }
  if (url.endsWith(".ts")) {
    // Node 22.6+ strips types itself; older Node versions use the repo's TypeScript.
    const [major, minor] = process.versions.node.split(".").map(Number);
    const stripsTypes = major > 22 || (major === 22 && minor >= 6);
    if (!stripsTypes) {
      const ts = require("typescript");
      const source = readFileSync(fileURLToPath(url), "utf8");
      const { outputText } = ts.transpileModule(source, {
        fileName: fileURLToPath(url),
        compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
      });
      return { format: "module", source: outputText, shortCircuit: true };
    }
  }
  return nextLoad(url, context);
}
