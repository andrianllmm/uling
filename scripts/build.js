// Writes every port, the preview, the website and the README's color table, or only the ports named: `node scripts/build.js obsidian`.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { ports } from "../src/ports/index.js";
import { createPreview } from "./preview.js";
import { createSwatches, updateReadme } from "./readme.js";
import { createSite } from "./site.js";

const root = new URL("../", import.meta.url);
const palette = JSON.parse(readFileSync(new URL("palette.json", root), "utf8"));
const names = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(ports);
const unknown = names.filter((name) => !ports[name]);
if (unknown.length)
  throw new Error(`Unknown port: ${unknown.join(", ")}. Choose from ${Object.keys(ports).join(", ")}.`);

function write(path, content) {
  const file = fileURLToPath(new URL(path, root));
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}

for (const name of names) {
  const files = ports[name].files(palette);
  // Icons can be renamed or dropped upstream, so old ones are cleared first.
  if (name === "vscode") rmSync(new URL("ports/vscode/icons", root), { recursive: true, force: true });
  for (const [path, content] of Object.entries(files)) write(`ports/${name}/${path}`, content);
  console.log(`Built ports/${name} (${Object.keys(files).length} files)`);
}

if (names.length === Object.keys(ports).length) {
  write("dist/preview.html", await createPreview(palette));
  for (const [path, content] of Object.entries(await createSite(palette))) write(`dist/site/${path}`, content);
  for (const [path, content] of Object.entries(createSwatches(palette))) write(path, content);
  write("README.md", updateReadme(readFileSync(new URL("README.md", root), "utf8"), palette));
  console.log("Built dist/preview.html, dist/site and the colors in README.md");
}
