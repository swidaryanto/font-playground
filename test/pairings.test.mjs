import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { suggestBodyFonts } from "../lib/pairings.ts";
import { WEIGHT_NAMES, fonts, weightsOf } from "../lib/weights.ts";

const heading = (family) => {
  const font = fonts.find((f) => f.family === family);
  assert.ok(font, `missing catalog family ${family}`);
  return font;
};

const familiesOf = (suggestions) => suggestions.map((s) => s.family);

describe("suggestBodyFonts", () => {
  test("pairs display, handwriting, and monospace headings with plain text faces", () => {
    const expected = ["Inter", "Source Serif 4", "Lora"];
    assert.deepEqual(familiesOf(suggestBodyFonts(heading("Abril Fatface"), fonts)), expected);
    assert.deepEqual(familiesOf(suggestBodyFonts(heading("Aguafina Script"), fonts)), expected);
    assert.deepEqual(familiesOf(suggestBodyFonts(heading("Anonymous Pro"), fonts)), expected);
  });

  test("treats a missing heading as a serif heading", () => {
    assert.deepEqual(familiesOf(suggestBodyFonts(undefined, fonts)), ["Source Serif 4", "Inter", "Newsreader"]);
  });

  test("skips pairing faces that are missing from the catalog", () => {
    const withoutInter = fonts.filter((f) => f.family !== "Inter");
    assert.deepEqual(
      familiesOf(suggestBodyFonts(heading("Lora"), withoutInter)),
      ["Source Serif 4", "Newsreader", "Libre Franklin"],
    );
    assert.deepEqual(
      familiesOf(suggestBodyFonts(heading("Abril Fatface"), withoutInter)),
      ["Source Serif 4", "Lora", "IBM Plex Sans"],
    );
  });

  test("attaches a note to every suggestion", () => {
    const lora = suggestBodyFonts(heading("Lora"), fonts);
    assert.equal(lora[0].note, "Serif · sturdy, built for screens");
    assert.equal(lora[1].note, "Sans · neutral, for UI-heavy pages");
    assert.equal(lora[2].note, "Serif · narrower, more contrast");

    const display = suggestBodyFonts(heading("Abril Fatface"), fonts);
    assert.equal(display[2].family, "Lora");
    assert.equal(display[2].note, "Serif · soft curves, calligraphic");
  });

  test("returns existing faces with notes for every catalog heading", () => {
    const available = new Set(fonts.map((f) => f.family));
    for (const font of fonts) {
      const suggestions = suggestBodyFonts(font, fonts);
      assert.ok(suggestions.length > 0 && suggestions.length <= 3, font.family);
      assert.ok(suggestions.every((s) => s.family !== font.family), font.family);
      assert.ok(suggestions.every((s) => available.has(s.family)), font.family);
      assert.ok(suggestions.every((s) => s.note.length > 0), font.family);
    }
  });
});

describe("pairing catalog", () => {
  test("every suggested body face ships Regular so the preview can load weight 400", () => {
    const suggested = new Set();
    for (const font of fonts) {
      for (const suggestion of suggestBodyFonts(font, fonts)) suggested.add(suggestion.family);
    }
    assert.ok(suggested.size > 0);
    for (const family of suggested) {
      assert.ok(weightsOf(family).includes(400), family);
    }
  });

  test("names every weight the catalog ships", () => {
    const unnamed = [...new Set(fonts.flatMap((f) => f.weights))].filter((w) => !WEIGHT_NAMES[w]);
    assert.deepEqual(unnamed, []);
  });
});
