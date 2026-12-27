import { toHex } from "./color.js";
import { semantic, tokenColors } from "./syntax.js";
import { workbench } from "./workbench.js";

/** How far `+` moves a color away from the background. */
const step = { dark: 0.06, light: -0.05 };

/** Colors that aren't in the palette. */
const extras = {
  none: { dark: "#00000000", light: "#00000000" },
  shadow: { dark: "#00000099", light: "#0000001f" },
  minimap: { dark: "#000000b3", light: "#000000b3" },
};
const ansi = { ansiBlack: { dark: "border", light: "text" }, ansiBrightWhite: { dark: "text", light: "faint" } };

/** Rules that need more than a token type. Selectors are `type.modifier:language`. */
const semanticRules = {
  "property.declaration": "property",
  "variable.readonly:python": "constant",
  "keyword:rust": "declaration",
  "keyword.controlFlow:rust": "keyword",
  const: "constant",
  boolean: "constant",
  builtinConstant: "constant",
  builtinType: "type",
  typeAlias: "type",
  union: "type",
  module: "type",
  selfKeyword: "special",
  selfParameter: "special",
  clsParameter: "special",
  lifetime: "special",
  escapeSequence: "special",
  formatSpecifier: "special",
};

export function expand(keys) {
  return keys.split(" ").flatMap((key) => {
    const group = key.match(/^(.*)\{(.*)\}(.*)$/);
    return group ? group[2].split(",").map((part) => group[1] + part + group[3]) : [key];
  });
}

/** Builds a VS Code color theme for `mode`, "dark" or "light". */
export function createTheme(palette, mode) {
  const resolve = (color) => {
    if (extras[color]) return extras[color][mode];
    const [, name, stronger, opacity] = (ansi[color]?.[mode] ?? color).match(/^(\w+?)(\+)?(?:\/(\d+))?$/);
    if (!palette[mode][name]) throw new Error(`Unknown color: ${color}`);
    const [l, c, h] = palette[mode][name];
    const alpha = opacity
      ? Math.round((opacity / 100) * 255)
          .toString(16)
          .padStart(2, "0")
      : "";
    return toHex([stronger ? l + step[mode] : l, c, h]) + alpha;
  };
  const syntax = (role) => resolve(palette.roles.syntax[role]);

  return {
    $schema: "vscode://schemas/color-theme",
    name: mode === "dark" ? palette.name : `${palette.name} Light`,
    type: mode,
    semanticHighlighting: true,
    colors: Object.fromEntries(workbench.flatMap(([color, keys]) => expand(keys).map((key) => [key, resolve(color)]))),
    semanticTokenColors: Object.fromEntries(
      Object.entries({ ...semantic, ...semanticRules }).map(([selector, role]) => [selector, syntax(role)]),
    ),
    tokenColors: tokenColors(syntax),
  };
}
