// 1. Every color in Giscus's own themes is set once.
// 2. Shiki turns the theme into the palette's CSS variables, all of which exist.
// 3. Text in Giscus is readable.
import { readFileSync } from "node:fs";
import { codeToHtml } from "shiki";
import { expand } from "../../src/keys.js";
import { files, giscus } from "../../src/ports/web.js";
import { checkContrast, checkCoverage } from "./helpers.js";

const sample = readFileSync(new URL("../../preview/samples/search.tsx", import.meta.url), "utf8");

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

export default async function check(palette) {
  const output = files(palette);
  const set = giscus.flatMap(([, keys]) => expand(keys));
  // From https://github.com/giscus/giscus/blob/main/styles/themes/dark.css
  const failures = checkCoverage("giscus-variables.txt", set);

  const html = await codeToHtml(sample, { lang: "tsx", theme: JSON.parse(output["shiki.json"]) });
  const used = new Set(html.match(/--uling-\w+/g));
  if (used.size < 8) failures.push(`Shiki used only ${used.size} colors`);
  if (/color:\s*#/.test(html)) failures.push("Shiki left a fixed color in the output");
  for (const name of used) if (!output["uling.css"].includes(`${name}:`)) failures.push(`missing variable: ${name}`);

  for (const mode of ["dark", "light"]) {
    const css = output[`giscus-${mode}.css`];
    if (/undefined|NaN/.test(css)) failures.push(`${mode}: invalid value`);
    const colorOf = (key) => css.match(new RegExp(`--color-${key}: (#[0-9a-f]{6});`))?.[1];
    failures.push(...checkContrast(mode, pairs, colorOf));
  }
  return {
    summary: `${set.length} Giscus colors set, ${pairs.length} text pairs checked, Shiki uses ${used.size} variables`,
    failures,
  };
}
