// Colors are readable on the main backgrounds, and accents are easy to tell apart.
import { contrast, distance, toHex } from "../../src/color.js";

const accents = ["sage", "eucalyptus", "rose", "clay", "ochre", "slate", "mauve", "red"];
const minimum = { text: 7, muted: 4.5, comment: 4.5, faint: 3 };
const minDistance = 0.05;
// Every text color must also stay readable on these backgrounds.
const backgrounds = { bg: 1, surface: 1, line: 1, selection: 0.7 };

export default async function check(palette) {
  const failures = [];
  const texts = [...Object.keys(minimum), ...accents];
  const closest = [];

  for (const mode of ["dark", "light"]) {
    const colors = palette[mode];
    for (const name of texts)
      for (const [background, scale] of Object.entries(backgrounds)) {
        const ratio = contrast(toHex(colors[name]), toHex(colors[background]));
        const needed = (minimum[name] ?? 4.5) * scale;
        if (ratio < needed) failures.push(`${mode}: ${name} on ${background} is ${ratio.toFixed(2)}, needs ${needed}`);
      }
    const pairs = accents
      .flatMap((a, i) => accents.slice(i + 1).map((b) => [distance(colors[a], colors[b]), `${mode} ${a} and ${b}`]))
      .sort((x, y) => x[0] - y[0]);
    closest.push(pairs[0]);
    for (const [d, names] of pairs) if (d < minDistance) failures.push(`${names} are too similar (${d.toFixed(3)})`);
  }

  for (const [group, roles] of Object.entries(palette.roles))
    for (const [role, color] of Object.entries(roles))
      if (!palette.dark[color] || !palette.light[color]) failures.push(`${group}.${role} uses unknown color ${color}`);

  const [d, names] = closest.sort((x, y) => x[0] - y[0])[0];
  return {
    summary: `${texts.length} text colors readable in both modes, closest accents are ${names} (${d.toFixed(3)})`,
    failures,
  };
}
