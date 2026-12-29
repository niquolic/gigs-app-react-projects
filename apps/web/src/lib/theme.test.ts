import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LOOKS, THEMES } from "./theme";

const css = readFileSync("src/app/globals.css", "utf8");

/** Colours of a theme, as the browser resolves them. */
function paletteOf(theme: string) {
  const colors: Record<string, string> = {};
  for (const [, selectors, body] of css.matchAll(/^([^{}@]*\[data-theme="[^{]*)\{([^}]*)\}/gm)) {
    if (!selectors.includes(`[data-theme="${theme}"]`)) continue;
    for (const [, name, value] of body.matchAll(/--([\w-]+): (#[0-9a-f]{6}|var\(--ink\));/g)) colors[name] = value;
  }
  return Object.fromEntries(Object.entries(colors).map(([name, value]) => [name, value.startsWith("var") ? colors.ink : value]));
}

function luminance(color: string) {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255).map((part) => part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}
function contrast(first: string, second: string) {
  const [dark, light] = [luminance(first), luminance(second)].sort((a, b) => a - b);
  return (light + 0.05) / (dark + 0.05);
}

describe.each(THEMES)("theme %s", (theme) => {
  const palette = paletteOf(theme);

  it("has a readable text on each ground", () => {
    const pairs = [
      ...["pink", "yellow", "sky", "red", "mint", "lavender", "grey"].map((ground) => ["ink", ground]),
      ["page-fg", "page"], ["page-soft", "page"], ["page-on-action", "page-action"], ["on-field", "field"], ["danger", "page"],
    ];
    expect(pairs.filter(([text, ground]) => !(contrast(palette[text], palette[ground]) >= 4.5))).toEqual([]);
  });

  it("gives the browser the ground of the page", () => {
    expect(LOOKS[theme].ground).toBe(palette.page);
  });
});
