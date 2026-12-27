// Checks that every file icon exists and stands out from the editor background.
import { existsSync, readFileSync } from "node:fs";
import { contrast, toHex } from "../src/color.js";

const url = (path) => new URL(`../vscode/icons/${path}`, import.meta.url);
const palette = JSON.parse(readFileSync(new URL("../palette.json", import.meta.url), "utf8"));
const theme = JSON.parse(readFileSync(url("uling-icons.json"), "utf8"));
const minimum = 2;
const problems = [];

for (const [mode, section] of [
  ["dark", theme],
  ["light", theme.light],
]) {
  const background = toHex(palette[mode].bg);
  const { iconDefinitions, light, hidesExplorerArrows, ...groups } = section;
  const ids = new Set(
    Object.values(groups).flatMap((group) => (typeof group === "string" ? group : Object.values(group))),
  );
  for (const id of ids) {
    const path = theme.iconDefinitions[id]?.iconPath;
    if (!path?.startsWith(`./${mode}/`) || !existsSync(url(path))) {
      problems.push(`${mode}: ${id} has no icon`);
      continue;
    }
    const colors = readFileSync(url(path), "utf8").match(/#[0-9a-f]{6}\b/gi) ?? [];
    const best = Math.max(0, ...colors.map((color) => contrast(color, background)));
    if (best < minimum) problems.push(`${mode}: ${id} is too faint (${best.toFixed(2)})`);
  }
}

console.log(`${Object.keys(theme.iconDefinitions).length} file icons checked`);
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
