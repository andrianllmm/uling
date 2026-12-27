// Runs every check, or only the ones named: `npm run check vscode web`.
import { readFileSync } from "node:fs";

const palette = JSON.parse(readFileSync(new URL("../palette.json", import.meta.url), "utf8"));
const all = ["palette", "syntax", "vscode", "icons", "obsidian", "web", "windows-terminal"];
const names = process.argv.length > 2 ? process.argv.slice(2) : all;
const unknown = names.filter((name) => !all.includes(name));
if (unknown.length) throw new Error(`Unknown check: ${unknown.join(", ")}. Choose from ${all.join(", ")}.`);

for (const name of names) {
  const { default: check } = await import(`./check/${name}.js`);
  const { summary, failures } = await check(palette);
  console.log(`${failures.length ? "FAIL" : "ok  "} ${name}: ${summary}`);
  if (failures.length) {
    console.error(failures.map((failure) => `     ${failure}`).join("\n"));
    process.exitCode = 1;
  }
}
