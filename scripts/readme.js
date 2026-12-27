import { groupColors, hexColors } from "../src/palette.js";

const row = (cells) => `| ${cells[0].padEnd(10)} | ${cells[1].padEnd(9)} | ${cells[2].padEnd(9)} |`;

/** Returns the README with its color table brought up to date. */
export function updateReadme(readme, palette) {
  const { neutrals, accents } = groupColors(palette);
  const [dark, light] = [hexColors(palette, "dark"), hexColors(palette, "light")];
  const table = [
    row(["Color", "Dark", "Light"]),
    row(["-".repeat(10), "-".repeat(9), "-".repeat(9)]),
    ...[...neutrals, ...accents].map((name) => row([name, `\`${dark[name]}\``, `\`${light[name]}\``])),
  ].join("\n");
  return readme.replace(/(<!-- colors:start -->)[\s\S]*(<!-- colors:end -->)/, `$1\n\n${table}\n\n$2`);
}
