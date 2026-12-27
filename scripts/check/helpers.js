import { readFileSync } from "node:fs";
import { contrast } from "../../src/color.js";

/**
 * Compares the keys a port sets with the app's own list in `reference/`. Every key in the list has to be set or in
 * `unset`. Pass `null` as `unset` if the port only sets some of them on purpose.
 */
export function checkCoverage(file, set, unset = []) {
  const reference = readFileSync(new URL(`reference/${file}`, import.meta.url), "utf8")
    .trim()
    .split("\n");
  const known = new Set([...set, ...(unset ?? [])]);
  const listed = new Set(reference);
  return [
    ...(unset ? reference.filter((key) => !known.has(key)).map((key) => `not covered: ${key}`) : []),
    ...[...known].filter((key) => !listed.has(key)).map((key) => `unknown: ${key}`),
    ...set.filter((key, i) => set.indexOf(key) !== i).map((key) => `set twice: ${key}`),
  ];
}

/** Checks `[text, surface, minimum]` pairs. */
export const checkContrast = (label, pairs, colorOf) =>
  pairs.flatMap(([text, surface, minimum]) => {
    const missing = [text, surface].filter((name) => !colorOf(name));
    if (missing.length) return [`${label}: no color for ${missing.join(" or ")}`];
    const ratio = contrast(colorOf(text), colorOf(surface));
    return ratio < minimum ? [`${label}: ${text} on ${surface} is ${ratio.toFixed(2)}, needs ${minimum}`] : [];
  });
