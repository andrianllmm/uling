import { toHex } from "./color.js";

/** Palette colors by kind, in the order they're listed in the preview and the README. */
export function groupColors(palette) {
  const backgrounds = ["bg", "surface", "raised", "line", "selection", "border"];
  const grays = ["faint", "comment", "muted", "text"];
  const accents = Object.keys(palette.dark).filter((name) => !backgrounds.includes(name) && !grays.includes(name));
  return { neutrals: [...backgrounds, ...grays], accents };
}

/** Every color of a mode as hex, by name. */
export const hexColors = (palette, mode) =>
  Object.fromEntries(Object.entries(palette[mode]).map(([name, color]) => [name, toHex(color)]));
