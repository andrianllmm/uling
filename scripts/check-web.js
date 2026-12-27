// 1. Every color in Giscus's own themes is set once.
// 2. Shiki turns the theme into the palette's CSS variables, all of which exist.
// 3. Text in Giscus is readable.
import { readFileSync } from "node:fs";
import { codeToHtml } from "shiki";
import { contrast } from "../src/color.js";
import { expand } from "../src/vscode.js";
import { createGiscusTheme, createShikiTheme, createVariables, giscus } from "../src/web.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const palette = JSON.parse(read("../palette.json"));
// From https://github.com/giscus/giscus/blob/main/styles/themes/dark.css
const reference = read("giscus-variables.txt").trim().split("\n");
const set = giscus.flatMap(([, keys]) => expand(keys));
const failures = [
  ...reference.filter((key) => !set.includes(key)).map((key) => `not covered: ${key}`),
  ...set.filter((key) => !reference.includes(key)).map((key) => `not a Giscus color: ${key}`),
  ...set.filter((key, i) => set.indexOf(key) !== i).map((key) => `set twice: ${key}`),
];

const html = await codeToHtml(read("../preview/samples/search.tsx"), { lang: "tsx", theme: createShikiTheme(palette) });
const variables = createVariables(palette);
const used = new Set(html.match(/var\(--uling-\w+\)/g));
if (used.size < 8) failures.push(`Shiki used only ${used.size} colors`);
if (/color:\s*#/.test(html)) failures.push("Shiki left a fixed color in the output");
for (const name of used) if (!variables.includes(`${name.slice(4, -1)}:`)) failures.push(`missing variable: ${name}`);

const pairs = [
  ["fg-default", "canvas-default", 7],
  ["fg-muted", "canvas-subtle", 4.5],
  ["fg-subtle", "canvas-default", 4.5],
  ["btn-text", "btn-bg", 7],
  ["btn-text", "btn-hover-bg", 7],
  ["btn-primary-text", "btn-primary-bg", 4.5],
  ["btn-primary-disabled-text", "btn-primary-disabled-bg", 4.5],
  ["accent-fg", "canvas-default", 4.5],
  ["danger-fg", "canvas-default", 4.5],
];
for (const mode of ["dark", "light"]) {
  const css = createGiscusTheme(palette, mode);
  if (/undefined|NaN/.test(css)) failures.push(`${mode}: invalid value`);
  const color = (key) => css.match(new RegExp(`--color-${key}: (#[0-9a-f]{6});`))[1];
  for (const [text, surface, minimum] of pairs) {
    const ratio = contrast(color(text), color(surface));
    if (ratio < minimum) failures.push(`${mode}: ${text} on ${surface} is ${ratio.toFixed(2)}, needs ${minimum}`);
  }
}

console.log(`${set.length} Giscus colors set, ${pairs.length} text pairs checked, Shiki uses ${used.size} variables`);
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
