import { readdirSync, readFileSync } from "node:fs";
import { codeToHtml } from "shiki";
import { groupColors, hexColors } from "../src/palette.js";
import { createShikiTheme } from "../src/shiki.js";

const read = (path, encoding = "utf8") => readFileSync(new URL(`../${path}`, import.meta.url), encoding);
const font = (pkg) => read(`node_modules/@fontsource-variable/${pkg}/files/${pkg}-latin-wght-normal.woff2`, "base64");
const declare = (entries) => entries.map(([name, value]) => `--${name}: ${value};`).join(" ");
const featured = ["search.tsx", "card.css", "train.py"];

/** Returns the preview page: code samples, interface elements and swatches in both modes. */
export async function createPreview(palette) {
  const { neutrals, accents } = groupColors(palette);
  const [dark, light] = [hexColors(palette, "dark"), hexColors(palette, "light")];
  const theme = createShikiTheme(palette);

  const code = {};
  for (const file of readdirSync(new URL("../preview/samples/", import.meta.url)))
    code[file] = await codeToHtml(read(`preview/samples/${file}`).trimEnd(), { lang: file.split(".").at(-1), theme });
  const pane = (file) => `<div class="pane"><header>${file}</header>${code[file]}</div>`;
  const panes = (files) => files.map(pane).join("\n");

  const swatch = (name) =>
    `<button class="swatch" data-color="${name}"><i style="background: var(--${name})"></i>${name}` +
    `<span class="dark-only">${dark[name]}</span><span class="light-only">${light[name]}</span></button>`;
  const swatches = (names) => names.map(swatch).join("\n");

  const values = {
    SANS: font("geist"),
    MONO: font("geist-mono"),
    DARK: declare(Object.entries(dark)),
    LIGHT: declare(Object.entries(light)),
    ROLES: declare([
      ...Object.entries(palette.roles.ui).map(([role, color]) => [`ui-${role}`, `var(--${color})`]),
      ...Object.keys(dark).map((name) => [`uling-${name}`, `var(--${name})`]),
    ]),
    LEFT: panes(featured.slice(0, 2)),
    RIGHT: panes(featured.slice(2)),
    MORE: panes(Object.keys(code).filter((file) => !featured.includes(file))),
    NEUTRALS: swatches(neutrals),
    ACCENTS: swatches(accents),
  };
  return read("preview/template.html").replace(/\{\{(\w+)\}\}/g, (_, key) => values[key]);
}
