// Writes the Windows Terminal color schemes to windows-terminal/uling.json.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createFragment } from "../src/windows-terminal.js";

const url = (path) => new URL(`../${path}`, import.meta.url);
const fragment = createFragment(JSON.parse(readFileSync(url("palette.json"), "utf8")));

for (const scheme of fragment.schemes)
  for (const [key, value] of Object.entries(scheme))
    if (key !== "name" && !/^#[0-9a-f]{6}$/.test(value)) throw new Error(`${scheme.name}: ${key} is ${value}`);

mkdirSync(url("windows-terminal/"), { recursive: true });
writeFileSync(url("windows-terminal/uling.json"), JSON.stringify(fragment, null, 2) + "\n");
console.log("Built windows-terminal/uling.json");
