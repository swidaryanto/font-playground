import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { levelsToCss } from "../lib/css.ts";
import { suggestBodyFonts } from "../lib/pairings.ts";
import { fonts } from "../lib/weights.ts";
import { familyParam, nearestWeight, weightsInUse, weightsOf } from "../lib/weights.ts";

const level = (overrides) => ({
  id: "body",
  tag: "P",
  name: "Body",
  selector: "p",
  fallback: "serif",
  family: "Source Serif 4",
  weight: 400,
  size: 19,
  leading: 1.65,
  tracking: 0,
  align: "left",
  ...overrides,
});

describe("weightsOf", () => {
  test("returns the weights a family ships, sorted", () => {
    const weights = weightsOf("Inter");
    assert.ok(weights.length > 1);
    assert.deepEqual(weights, [...weights].sort((a, b) => a - b));
    assert.ok(weights.includes(400));
  });

  test("falls back to 400 for an unknown family", () => {
    assert.deepEqual(weightsOf("No Such Font"), [400]);
  });

  test("leaves icon fonts out of the selectable list", () => {
    assert.ok(fonts.every((font) => font.category !== "icons"));
  });
});

describe("nearestWeight", () => {
  test("keeps a weight the family ships", () => {
    assert.equal(nearestWeight("Inter", 700), 700);
  });

  test("picks the heavier weight when two are equally close", () => {
    assert.equal(nearestWeight("Inter", 450), 500);
    assert.equal(nearestWeight("Inter", 550), 600);
  });

  test("falls back to 400 for an unknown family", () => {
    assert.equal(nearestWeight("No Such Font", 700), 400);
  });

  test("stays on the only weight of a single-weight family", () => {
    assert.deepEqual(weightsOf("Abril Fatface"), [400]);
    assert.equal(nearestWeight("Abril Fatface", 900), 400);
  });
});

describe("familyParam", () => {
  test("requests each weight in use on the wght axis", () => {
    assert.equal(familyParam("Inter", [400, 700]), "family=Inter:wght@400;700");
  });

  test("turns spaces in a family name into plus signs", () => {
    assert.equal(familyParam("Source Serif 4", [400, 600]), "family=Source+Serif+4:wght@400;600");
  });

  test("omits the axis for a lone 400 or a single-weight 400 family", () => {
    assert.equal(familyParam("Inter", [400]), "family=Inter");
    assert.equal(familyParam("Abril Fatface", [400]), "family=Abril+Fatface");
  });

  test("names the shipped weight when a family does not include 400", () => {
    assert.deepEqual(weightsOf("Buda"), [300]);
    assert.deepEqual(weightsOf("Coda Caption"), [800]);
    assert.deepEqual(weightsOf("UnifrakturCook"), [700]);
    assert.equal(familyParam("Buda", [300]), "family=Buda:wght@300");
    assert.equal(familyParam("Coda Caption", [800]), "family=Coda+Caption:wght@800");
    assert.equal(familyParam("UnifrakturCook", [700]), "family=UnifrakturCook:wght@700");
    assert.equal(familyParam("Sunflower", [300, 700]), "family=Sunflower:wght@300;700");
  });

  test("drops weights the family does not ship", () => {
    assert.equal(familyParam("Abril Fatface", [400, 700]), "family=Abril+Fatface");
    assert.equal(familyParam("Inter", [450, 700]), "family=Inter:wght@700");
    assert.equal(familyParam("Buda", [400, 700]), "family=Buda:wght@300");
    assert.equal(familyParam("Sunflower", [400]), "family=Sunflower:wght@300;500;700");
  });
});

describe("weightsInUse", () => {
  test("groups weights by family and skips weights a family does not ship", () => {
    const inUse = weightsInUse([
      level({ family: "Inter", weight: 700 }),
      level({ family: "Inter", weight: 400 }),
      level({ family: "Inter", weight: 700 }),
      level({ family: "Abril Fatface", weight: 700 }),
    ]);
    assert.deepEqual(inUse.get("Inter"), [400, 700]);
    assert.equal(inUse.has("Abril Fatface"), false);
  });
});

describe("levelsToCss", () => {
  test("imports only the families and weights in use", () => {
    const css = levelsToCss([
      level({ id: "h1", name: "Heading 1", selector: "h1", family: "Instrument Serif", weight: 400 }),
      level({ id: "eyebrow", name: "Eyebrow", selector: ".eyebrow", fallback: "sans-serif", family: "Inter", weight: 600, tracking: 12, uppercase: true }),
    ]);
    assert.ok(
      css.startsWith('@import url("https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Inter:wght@600&display=swap");'),
    );
    assert.ok(css.includes("letter-spacing: 0.12em;"));
    assert.ok(css.includes("text-transform: uppercase;"));
    assert.ok(css.includes('font-family: "Instrument Serif", serif;'));
  });

  test("requests the wght axis for a family that does not ship 400", () => {
    const css = levelsToCss([
      level({ family: "Buda", weight: 300, fallback: "sans-serif" }),
    ]);
    assert.ok(css.startsWith('@import url("https://fonts.googleapis.com/css2?family=Buda:wght@300&display=swap");'));
  });

  test("writes negative tracking in em and leaves out uppercase when it is off", () => {
    const css = levelsToCss([level({ tracking: -2 })]);
    assert.ok(css.includes("letter-spacing: -0.02em;"));
    assert.ok(!css.includes("text-transform"));
  });
});

describe("suggestBodyFonts", () => {
  test("pairs a serif heading with serif and sans text faces", () => {
    const lora = fonts.find((font) => font.family === "Lora");
    assert.deepEqual(
      suggestBodyFonts(lora, fonts).map((s) => s.family),
      ["Source Serif 4", "Inter", "Newsreader"],
    );
  });

  test("pairs a sans heading with serif text faces", () => {
    const inter = fonts.find((font) => font.family === "Inter");
    assert.deepEqual(
      suggestBodyFonts(inter, fonts).map((s) => s.family),
      ["Source Serif 4", "Newsreader", "Literata"],
    );
  });

  test("never suggests the heading font itself and returns at most three", () => {
    const sourceSerif = fonts.find((font) => font.family === "Source Serif 4");
    const suggestions = suggestBodyFonts(sourceSerif, fonts);
    assert.ok(suggestions.length <= 3);
    assert.ok(suggestions.every((s) => s.family !== "Source Serif 4"));
  });
});
