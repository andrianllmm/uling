// Every file icon exists and stands out from the editor background.
import { contrast, toHex } from "../../src/color.js";
import { iconFiles } from "../../src/ports/vscode/icons.js";

const minimum = 2;

export default async function check(palette) {
  const files = iconFiles(palette);
  const theme = JSON.parse(files["icons/uling-icons.json"]);
  const failures = [];

  for (const [mode, section] of [
    ["dark", theme],
    ["light", theme.light],
  ]) {
    const background = toHex(palette[mode].bg);
    const { iconDefinitions, light, hidesExplorerArrows, ...groups } = section;
    const names = Object.values(groups).flatMap((group) => (typeof group === "string" ? group : Object.values(group)));
    for (const id of new Set(names)) {
      const path = theme.iconDefinitions[id]?.iconPath;
      const svg = files[path?.replace("./", "icons/")];
      if (!svg || !path.startsWith(`./${mode}/`)) {
        failures.push(`${mode}: ${id} has no icon`);
        continue;
      }
      const best = Math.max(0, ...(svg.match(/#[0-9a-f]{6}\b/gi) ?? []).map((color) => contrast(color, background)));
      if (best < minimum) failures.push(`${mode}: ${id} is too faint (${best.toFixed(2)})`);
    }
  }
  return { summary: `${Object.keys(theme.iconDefinitions).length} icons checked`, failures };
}
