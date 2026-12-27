// Builds Uling for websites: CSS variables, a Shiki theme that uses them, and Giscus themes.
import { toHex } from "./color.js";
import { tokenColors } from "./syntax.js";
import { expand } from "./vscode.js";

const header = "/* Uling. Generated from palette.json. */";
const block = (selector, entries) =>
  `${selector} {\n${entries.map(([key, value]) => `  ${key}: ${value};`).join("\n")}\n}\n`;

/** Every palette color as `--uling-<name>`: light by default, dark under `.dark` or `data-theme="dark"`. */
export function createVariables(palette) {
  const colors = (mode) => Object.entries(palette[mode]).map(([name, color]) => [`--uling-${name}`, toHex(color)]);
  return [header, block(":root", colors("light")), block('.dark,\n[data-theme="dark"]', colors("dark"))].join("\n");
}

/** A Shiki theme that follows the page's mode, because its colors are the variables above. */
export const createShikiTheme = ({ roles }) => ({
  name: "uling",
  type: "dark",
  colors: { "editor.background": "var(--uling-bg)", "editor.foreground": "var(--uling-text)" },
  tokenColors: tokenColors((role) => `var(--uling-${roles.syntax[role]})`),
});

/** `[color[/opacity%], variables]`, where a color is a palette color or a syntax role. */
export const giscus = [
  // Code
  ["comment", "prettylights-syntax-comment"],
  ["constant", "prettylights-syntax-constant"],
  ["function", "prettylights-syntax-entity"],
  ["keyword", "prettylights-syntax-{keyword,entity-tag,markup-list}"],
  ["string", "prettylights-syntax-string"],
  ["special", "prettylights-syntax-string-regexp"],
  ["variable", "prettylights-syntax-{variable,storage-modifier-import,markup-italic,markup-bold}"],
  ["heading", "prettylights-syntax-markup-heading"],
  ["link", "prettylights-syntax-constant-other-reference-link"],
  ["punctuation", "prettylights-syntax-{brackethighlighter-angle,sublimelinter-gutter-mark}"],
  ["invalid", "prettylights-syntax-{brackethighlighter-unmatched,invalid-illegal-bg,carriage-return-bg}"],
  ["bg", "prettylights-syntax-{invalid-illegal-text,carriage-return-text}"],
  ["deleted", "prettylights-syntax-markup-deleted-text"],
  ["deleted/15", "prettylights-syntax-markup-deleted-bg"],
  ["inserted", "prettylights-syntax-markup-inserted-text"],
  ["inserted/15", "prettylights-syntax-markup-inserted-bg"],
  ["changed", "prettylights-syntax-markup-changed-text"],
  ["changed/15", "prettylights-syntax-markup-changed-bg"],
  ["muted", "prettylights-syntax-markup-ignored-text"],
  ["raised", "prettylights-syntax-markup-ignored-bg"],
  ["diffHeader", "prettylights-syntax-meta-diff-range"],

  // Buttons
  ["text", "btn-text"],
  ["raised", "btn-bg"],
  ["border", "btn-{border,hover-bg,hover-border,active-bg}"],
  ["sage", "btn-active-border"],
  ["line", "btn-selected-bg"],
  ["none", "btn-{shadow,inset-shadow} primer-shadow-inset"],
  ["none", "btn-primary-{shadow,inset-shadow,selected-shadow}"],
  ["bg", "btn-primary-text"],
  ["sage", "btn-primary-{bg,border,selected-bg}"],
  ["sage/85", "btn-primary-{hover-bg,hover-border}"],
  ["muted", "btn-primary-disabled-text"],
  ["line", "btn-primary-{disabled-bg,disabled-border}"],

  // Surfaces
  ["bg", "canvas-{default,overlay}"],
  ["surface", "canvas-{inset,subtle} segmented-control-bg"],
  ["raised", "segmented-control-button-bg action-list-item-default-hover-bg social-reaction-bg-hover"],
  ["line", "social-reaction-bg-reacted-hover"],
  ["border", "border-{default,muted} segmented-control-button-selected-border"],
  ["faint/25", "neutral-muted"],

  // Text and status
  ["text", "fg-default"],
  ["muted", "fg-muted"],
  ["comment", "fg-subtle"],
  ["sage", "accent-{fg,emphasis} success-fg"],
  ["sage/40", "accent-muted"],
  ["sage/10", "accent-subtle"],
  ["ochre", "attention-fg"],
  ["ochre/40", "attention-muted"],
  ["ochre/15", "attention-subtle"],
  ["red", "danger-fg"],
  ["red/40", "danger-muted"],
  ["red/10", "danger-subtle"],
];

// The images Giscus uses in its own light and dark themes.
const images = {
  dark: ["progressive-disclosure-line-dark.svg", "mona-loading-dark.gif"],
  light: ["progressive-disclosure-line.svg", "mona-loading-default.gif"],
};

export function createGiscusTheme(palette, mode) {
  const value = (spec) => {
    if (spec === "none") return "0 0 transparent";
    const [color, opacity] = spec.split("/");
    const hex = toHex(palette[mode][palette.roles.syntax[color] ?? color]);
    const alpha = Math.round(opacity * 2.55);
    return opacity ? hex + alpha.toString(16).padStart(2, "0") : hex;
  };
  const [line, loading] = images[mode];
  return [
    header,
    block(
      "main",
      giscus.flatMap(([spec, keys]) => expand(keys).map((key) => [`--color-${key}`, value(spec)])),
    ),
    block("main .pagination-loader-container", [
      ["background-image", `url("https://github.com/images/modules/pulls/${line}")`],
    ]),
    block("main .gsc-loading-image", [
      ["background-image", `url("https://github.githubassets.com/images/${loading}")`],
    ]),
  ].join("\n");
}
