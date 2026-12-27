import { readFileSync } from "node:fs";
import { contrast, distance, toHex } from "../src/color.js";

const palette = JSON.parse(readFileSync(new URL("../palette.json", import.meta.url)));
const accents = ["sage", "eucalyptus", "rose", "clay", "ochre", "slate", "mauve", "red"];
const minimum = { text: 7, muted: 4.5, comment: 4.5, faint: 3 };
const minDistance = 0.05;
// Every text color must also stay readable on these backgrounds.
const backgrounds = { bg: 1, surface: 1, line: 1, selection: 0.7 };
const failures = [];

for (const mode of ["dark", "light"]) {
  const colors = palette[mode];
  console.log(`\n${mode} (contrast on ${Object.keys(backgrounds).join(" / ")})`);
  for (const name of [...Object.keys(minimum), ...accents]) {
    const hex = toHex(colors[name]);
    const ratios = Object.keys(backgrounds).map((bg) => contrast(hex, toHex(colors[bg])));
    const min = minimum[name] ?? 4.5;
    const ok = Object.values(backgrounds).every((scale, i) => ratios[i] >= min * scale);
    console.log(`  ${ok ? "ok  " : "FAIL"} ${name.padEnd(11)} ${hex}  ${ratios.map((r) => r.toFixed(1)).join(" / ")}`);
    if (!ok) failures.push(`${mode}.${name} is below ${min}:1`);
  }
  const pairs = accents
    .flatMap((a, i) => accents.slice(i + 1).map((b) => [distance(colors[a], colors[b]), a, b]))
    .sort((x, y) => x[0] - y[0]);
  console.log(
    `  closest: ${pairs
      .slice(0, 3)
      .map(([d, a, b]) => `${a}/${b} ${d.toFixed(3)}`)
      .join(", ")}`,
  );
  for (const [d, a, b] of pairs) if (d < minDistance) failures.push(`${mode} ${a} and ${b} are too similar`);
}

for (const [group, roles] of Object.entries(palette.roles))
  for (const [role, color] of Object.entries(roles))
    if (!palette.dark[color] || !palette.light[color]) failures.push(`${group}.${role} uses unknown color ${color}`);

if (failures.length) {
  console.error(`\n${failures.join("\n")}`);
  process.exit(1);
}
