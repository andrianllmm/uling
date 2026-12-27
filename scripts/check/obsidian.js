// 1. Every variable the theme sets exists in Obsidian and is set once.
// 2. The CSS follows Obsidian's guidelines: no !important and nothing loaded from elsewhere.
// 3. Text is readable on the surface it appears on.
// 4. The versions match, since Obsidian looks for a release named after the one in manifest.json.
import { readFileSync } from "node:fs";
import { toHex } from "../../src/color.js";
import { expand } from "../../src/keys.js";
import { files, manifest, variables } from "../../src/ports/obsidian.js";
import { checkContrast, checkCoverage } from "./helpers.js";

const versionOf = (path) => JSON.parse(readFileSync(new URL(`../../${path}`, import.meta.url), "utf8")).version;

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

export default async function check(palette) {
  const set = variables.flatMap(([, keys]) => expand(keys));
  const css = files(palette)["theme.css"];
  const failures = [
    // Custom properties in the stylesheet of Obsidian 1.16.2.
    ...checkCoverage("obsidian-variables.txt", set, null),
    ...["!important", "url(", "@import", "undefined"]
      .filter((text) => css.includes(text))
      .map((text) => `found ${text}`),
    ...["package.json", "ports/vscode/package.json"]
      .filter((path) => versionOf(path) !== manifest.version)
      .map((path) => `version differs from manifest.json: ${path}`),
    ...["dark", "light"].flatMap((mode) => checkContrast(mode, pairs, (name) => toHex(palette[mode][name]))),
  ];
  return { summary: `${set.length} variables set, ${pairs.length} text pairs checked`, failures };
}
