// Writes the VS Code themes and dist/preview.html, and refreshes the color table in the README.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { codeToHtml } from "shiki";
import { toHex } from "../src/color.js";
import { colorReplacements, theme } from "../src/shiki.js";
import { createTheme } from "../src/vscode.js";

const url = (path) => new URL(`../${path}`, import.meta.url);
const read = (path, encoding = "utf8") => readFileSync(url(path), encoding);
const palette = JSON.parse(read("palette.json"));
for (const [mode, file] of [
  ["dark", "uling.json"],
  ["light", "uling-light.json"],
])
  writeFileSync(url(`vscode/themes/${file}`), JSON.stringify(createTheme(palette, mode), null, 2) + "\n");

const names = Object.keys(palette.dark);
const hex = Object.fromEntries(
  ["dark", "light"].map((mode) => [mode, Object.fromEntries(names.map((name) => [name, toHex(palette[mode][name])]))]),
);

const declare = (entries) => entries.map(([name, value]) => `--${name}: ${value};`).join(" ");
const roles = Object.entries(palette.roles).flatMap(([group, map]) =>
  Object.entries(map).map(([role, color]) => [`${group === "syntax" ? "syn" : group}-${role}`, `var(--${color})`]),
);

const code = {};
for (const file of readdirSync(url("preview/samples/")))
  code[file] = await codeToHtml(read(`preview/samples/${file}`).trimEnd(), {
    lang: file.split(".").at(-1),
    theme,
    colorReplacements,
  });
const pane = (file) => `<div class="pane"><header>${file}</header>${code[file]}</div>`;
const featured = ["search.tsx", "card.css", "train.py"];

const backgrounds = ["bg", "surface", "raised", "line", "selection", "border"];
const grays = ["faint", "comment", "muted", "text"];
const accents = names.filter((name) => !backgrounds.includes(name) && !grays.includes(name));
const swatches = (list) =>
  list
    .map(
      (name) =>
        `<button class="swatch" data-color="${name}"><i style="background: var(--${name})"></i>${name}` +
        `<span class="dark-only">${hex.dark[name]}</span><span class="light-only">${hex.light[name]}</span></button>`,
    )
    .join("\n");

const font = (pkg) => read(`node_modules/@fontsource-variable/${pkg}/files/${pkg}-latin-wght-normal.woff2`, "base64");
const values = {
  SANS: font("geist"),
  MONO: font("geist-mono"),
  DARK: declare(Object.entries(hex.dark)),
  LIGHT: declare(Object.entries(hex.light)),
  ROLES: declare(roles),
  LEFT: featured.slice(0, 2).map(pane).join("\n"),
  RIGHT: pane(featured[2]),
  MORE: Object.keys(code)
    .filter((file) => !featured.includes(file))
    .map(pane)
    .join("\n"),
  NEUTRALS: swatches([...backgrounds, ...grays]),
  ACCENTS: swatches(accents),
};
mkdirSync(url("dist/"), { recursive: true });
writeFileSync(
  url("dist/preview.html"),
  read("preview/template.html").replace(/\{\{(\w+)\}\}/g, (_, key) => values[key]),
);

const row = (cells) => `| ${cells[0].padEnd(10)} | ${cells[1].padEnd(9)} | ${cells[2].padEnd(9)} |`;
const table = [
  row(["Color", "Dark", "Light"]),
  row(["-".repeat(10), "-".repeat(9), "-".repeat(9)]),
  ...[...backgrounds, ...grays, ...accents].map((name) =>
    row([name, `\`${hex.dark[name]}\``, `\`${hex.light[name]}\``]),
  ),
].join("\n");
writeFileSync(
  url("README.md"),
  read("README.md").replace(/(<!-- colors:start -->)[\s\S]*(<!-- colors:end -->)/, `$1\n\n${table}\n\n$2`),
);
console.log("Built vscode/themes and dist/preview.html");
