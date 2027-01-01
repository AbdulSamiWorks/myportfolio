import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { SCENES } from "./scenes.ts";

type Rgb = [number, number, number];

const css = readFileSync(new URL("./colours.css", import.meta.url), "utf8");

/** The colours of one scene, by name. */
function coloursOf(scene: string): Record<string, Rgb> {
  const block = css.match(new RegExp(`\\[data-scene="${scene}"\\] \\{([^}]*)\\}`))?.[1] ?? "";
  const lines = block.matchAll(/--([\w-]+): (\d+) (\d+) (\d+);/g);
  return Object.fromEntries([...lines].map(([, name, r, g, b]) => [name, [Number(r), Number(g), Number(b)]]));
}

/** How much two colours differ in brightness, as WCAG counts it: from 1 to 21. */
function contrast(one: Rgb, other: Rgb): number {
  const light = ([r, g, b]: Rgb) => {
    const [red, green, blue] = [r, g, b].map((value) => {
      const part = value / 255;
      return part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  };
  const [low, high] = [light(one), light(other)].sort((a, b) => a - b);
  return (high + 0.05) / (low + 0.05);
}

const WHITE: Rgb = [255, 255, 255];
const BEHIND_TEXT = ["sky", "glow", "page", "tint", "two", "three"];

for (const { id, name } of Object.values(SCENES)) {
  test(`${name} has its own colours, and every word is easy to read`, () => {
    const colours = coloursOf(id);
    for (const back of BEHIND_TEXT) {
      assert.ok(contrast(colours.ink, colours[back]) >= 7, `ink on ${back}`);
      assert.ok(contrast(colours.soft, colours[back]) >= 4.5, `soft on ${back}`);
      assert.ok(contrast(colours.accent, colours[back]) >= 4.5, `accent on ${back}`);
    }
    assert.ok(contrast(WHITE, colours.accent) >= 4.5, "white on the main button");
  });
}
