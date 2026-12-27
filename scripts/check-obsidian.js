// 1. Every variable the theme sets exists in Obsidian and is set once.
// 2. The CSS follows Obsidian's guidelines: no !important and nothing loaded from elsewhere.
// 3. Text is readable on the surface it appears on.
// 4. The versions match, since Obsidian looks for a release named after the one in manifest.json.
import { readFileSync } from "node:fs";
import { contrast, toHex } from "../src/color.js";
import { createCss, variables } from "../src/obsidian.js";
import { expand } from "../src/vscode.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const json = (path) => JSON.parse(read(path));
const palette = json("../palette.json");
const manifest = json("../manifest.json");
// Custom properties in the stylesheet of Obsidian 1.16.2.
const reference = new Set(read("obsidian-variables.txt").trim().split("\n"));
const set = variables.flatMap(([, keys]) => expand(keys));
const css = createCss(palette, manifest);
const failures = [
  ...set.filter((key) => !reference.has(key)).map((key) => `not an Obsidian variable: ${key}`),
  ...set.filter((key, i) => set.indexOf(key) !== i).map((key) => `set twice: ${key}`),
  ...["!important", "url(", "@import", "undefined"].filter((text) => css.includes(text)).map((text) => `found ${text}`),
  ...["../package.json", "../vscode/package.json"]
    .filter((path) => json(path).version !== manifest.version)
    .map((path) => `version differs from manifest.json: ${path}`),
];

// Text, surface, minimum contrast.
const pairs = [
  ["text", "bg", 7],
  ["text", "raised", 7],
  ["text", "line", 7],
  ["text", "selection", 7],
  ["muted", "surface", 4.5],
  ["comment", "bg", 4.5],
  ["comment", "surface", 4.5],
  ["bg", "sage", 4.5],
  ...["sage", "slate", "red", "clay", "ochre", "eucalyptus", "mauve", "rose"].map((name) => [name, "surface", 4.5]),
];
for (const mode of ["dark", "light"])
  for (const [text, surface, minimum] of pairs) {
    const ratio = contrast(toHex(palette[mode][text]), toHex(palette[mode][surface]));
    if (ratio < minimum) failures.push(`${mode}: ${text} on ${surface} is ${ratio.toFixed(2)}, needs ${minimum}`);
  }

console.log(`${set.length} Obsidian variables set, ${pairs.length} text pairs checked`);
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
