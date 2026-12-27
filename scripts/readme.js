import { groupColors, hexColors } from "../src/palette.js";

const swatchPath = (mode, name) => `assets/colors/${mode}/${name}.svg`;

/** A small image of every color, by path. GitHub doesn't allow styles in a README. */
export function createSwatches(palette) {
  // The outline keeps colors visible on a page of the same color.
  const swatch = (hex) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16">` +
    `<path d="M8 0.5 14.5 4.25V11.75L8 15.5 1.5 11.75V4.25Z" fill="${hex}" stroke="#808080" stroke-opacity="0.4" /></svg>\n`;
  return Object.fromEntries(
    ["dark", "light"].flatMap((mode) =>
      Object.entries(hexColors(palette, mode)).map(([name, hex]) => [swatchPath(mode, name), swatch(hex)]),
    ),
  );
}

/** Returns the README with its color table brought up to date. */
export function updateReadme(readme, palette) {
  const { neutrals, accents } = groupColors(palette);
  const colors = { dark: hexColors(palette, "dark"), light: hexColors(palette, "light") };
  const cell = (mode, name) => `<img src="${swatchPath(mode, name)}" alt="" /> \`${colors[mode][name]}\``;
  const rows = [
    ["Color", "Dark", "Light"],
    ...[...neutrals, ...accents].map((name) => [name, cell("dark", name), cell("light", name)]),
  ];
  const widths = rows[0].map((_, i) => Math.max(...rows.map((row) => row[i].length)));
  const line = (cells) => `| ${cells.map((text, i) => text.padEnd(widths[i])).join(" | ")} |`;
  const table = [line(rows[0]), line(widths.map((width) => "-".repeat(width))), ...rows.slice(1).map(line)].join("\n");
  return readme.replace(/(<!-- colors:start -->)[\s\S]*(<!-- colors:end -->)/, `$1\n\n${table}\n\n$2`);
}
