// Recolors the Material Icon Theme with the palette, keeping its shapes and file associations.
import { readFileSync } from "node:fs";
import { fromHex, toHex } from "../../color.js";

const accents = ["sage", "eucalyptus", "rose", "clay", "ochre", "slate", "mauve"];
const pattern = /#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/gi;
const drawn = /<(?:path|circle|rect|polygon|ellipse)\b(?![^>]*(?:fill|stroke|style)[=:])/;

const normalize = (hex) => (hex.length === 4 ? "#" + [...hex.slice(1)].map((c) => c + c).join("") : hex).toLowerCase();
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const hueGap = (a, b) => Math.abs(((a - b + 540) % 360) - 180);

/** The palette color a source color belongs to: the nearest accent by hue, or a gray. */
function family([, C, H], palette) {
  if (C < 0.045) return "comment";
  return accents.reduce((best, name) => (hueGap(H, palette[name][2]) < hueGap(H, palette[best][2]) ? name : best));
}

const folderShades = {
  dark: { body: 0.52, symbol: 0.88, step: -0.12 },
  light: { body: 0.72, symbol: 0.38, step: 0.12 },
};

/** Folders are a mid shade, with the symbol on top pale in dark mode and deep in light mode so it stays readable. */
function folderColors(svg, colors, palette, mode) {
  const { body, symbol, step } = folderShades[mode];
  const tag = svg.match(/<[^>]*id="folder"[^>]*>/)?.[0] ?? "";
  const base = normalize(tag.match(pattern)?.[0] ?? colors[0]);
  const shades = {};
  return Object.fromEntries(
    colors.map((hex) => {
      const name = family(fromHex(hex), palette);
      const [, C, H] = palette[name];
      if (hex === base) return [hex, toHex([body, C, H])];
      shades[name] = (shades[name] ?? -1) + 1;
      return [hex, toHex([symbol + step * Math.min(shades[name], 2), C, H])];
    }),
  );
}

/**
 * Maps every color in an icon to the palette. The first color of each family becomes the palette color itself, and
 * other shades of it stay lighter or darker by a visible step, so details drawn in a second shade survive.
 */
export function iconColors(svg, palette, mode, folder = false) {
  const colors = [...new Set((svg.match(pattern) ?? []).map(normalize))];
  if (folder) return folderColors(svg, colors, palette, mode);
  const anchors = {};
  const mapped = {};
  const colorful = colors.some((hex) => family(fromHex(hex), palette) !== "comment");
  for (const hex of colors) {
    const source = fromHex(hex);
    const name = family(source, palette);
    // Near-white and near-black details on a colored shape.
    if (colorful && name === "comment" && (source[0] > 0.9 || source[0] < 0.35)) {
      mapped[hex] = toHex(palette[source[0] > 0.9 === (mode === "dark") ? "text" : "bg"]);
      continue;
    }
    const [L, C, H] = palette[name];
    anchors[name] ??= source[0];
    const gap = source[0] - anchors[name];
    const step = Math.abs(gap) < 0.02 ? 0 : Math.sign(gap) * clamp(Math.abs(gap) * 0.8, 0.09, 0.3);
    mapped[hex] = toHex([clamp(L + step, 0.36, 0.95), C, H]);
  }
  return mapped;
}

export function recolor(svg, palette, mode, folder) {
  const mapped = iconColors(svg, palette, mode, folder);
  const colored = svg.replace(pattern, (hex) => mapped[normalize(hex)]);
  // Shapes without a color would fall back to black.
  if (!drawn.test(colored) || /<svg[^>]*\sfill=/.test(colored)) return colored;
  return colored.replace("<svg", `<svg fill="${Object.values(mapped)[0] ?? toHex(palette.comment)}"`);
}

const associations = ["fileExtensions", "fileNames", "languageIds", "folderNames", "folderNamesExpanded"];
const defaults = ["file", "folder", "folderExpanded", "rootFolder", "rootFolderExpanded"];

/** The file icon theme, and the source icon behind each file it needs. */
function createIconTheme(manifest) {
  const files = {};
  const definitions = {};
  const define = (mode, name) => {
    const id = mode === "dark" ? name : `${name}@light`;
    const path = `${mode}/${name}.svg`;
    files[path] = { mode, source: manifest.iconDefinitions[name].iconPath.split("/").at(-1) };
    definitions[id] = { iconPath: `./${path}` };
    return id;
  };
  const section = (mode, overrides = {}) => ({
    ...Object.fromEntries(defaults.map((key) => [key, define(mode, overrides[key] ?? manifest[key])])),
    ...Object.fromEntries(
      associations.map((key) => [
        key,
        Object.fromEntries(
          Object.entries({ ...manifest[key], ...overrides[key] }).map(([match, name]) => [match, define(mode, name)]),
        ),
      ]),
    ),
  });
  const dark = section("dark");
  const light = section("light", manifest.light);
  return { theme: { hidesExplorerArrows: false, iconDefinitions: definitions, ...dark, light }, files };
}

const material = new URL("../../../node_modules/material-icon-theme/", import.meta.url);
const read = (path) => readFileSync(new URL(path, material), "utf8");

/** Every file of the icon theme, by path. */
export function iconFiles(palette) {
  const { theme, files } = createIconTheme(JSON.parse(read("dist/material-icons.json")));
  const icons = Object.entries(files).map(([path, { mode, source }]) => [
    `icons/${path}`,
    recolor(read(`icons/${source}`), palette[mode], mode, source.startsWith("folder")),
  ]);
  return {
    "icons/uling-icons.json": JSON.stringify(theme),
    "icons/LICENSE": read("LICENSE"),
    ...Object.fromEntries(icons),
  };
}
