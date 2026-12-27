// Builds the Obsidian theme. It sets Obsidian's own CSS variables, so plugins and snippets built on them follow along.
import { readFileSync } from "node:fs";
import { toHex } from "../color.js";
import { expand } from "../keys.js";

/** `[value, variables]`. A palette color name becomes that color, anything else is used as is. */
export const variables = [
  // Obsidian's base scale, from the background to the text
  ["bg", "color-base-00"],
  ["surface", "color-base-{05,10,20}"],
  ["raised", "color-base-25"],
  ["border", "color-base-30"],
  ["color-mix(in oklab, var(--uling-border) 75%, var(--uling-faint))", "color-base-35"],
  ["color-mix(in oklab, var(--uling-border) 50%, var(--uling-faint))", "color-base-40"],
  ["faint", "color-base-50"],
  ["comment", "color-base-60"],
  ["muted", "color-base-70"],
  ["text", "color-base-100"],

  // Named colors, used by callouts, highlights, the graph, Canvas and Mermaid
  ["red", "color-red"],
  ["clay", "color-orange"],
  ["ochre", "color-yellow"],
  ["sage", "color-green"],
  ["eucalyptus", "color-cyan"],
  ["slate", "color-blue"],
  ["mauve", "color-purple"],
  ["rose", "color-pink"],
  ["var(--color-accent)", "color-accent-1"],

  // Surfaces
  ["bg", "background-secondary"],
  ["surface", "background-{secondary-alt,modifier-form-field} {menu,prompt,suggestion}-background"],
  ["raised", "background-modifier-message interactive-normal"],
  ["border", "interactive-hover"],
  ["line", "nav-item-background-active"],
  ["selection", "text-selection"],

  // Text
  ["comment", "text-faint callout-quote"],
  ["text", "{notice,tooltip}-color"],
  ["bg", "text-on-accent"],
  ["text", "text-on-accent-inverted"],
  ["slate", "link-external-color"],
  ["text", "link-external-color-hover"],
  ["muted", "link-unresolved-color blockquote-color mermaid-line-color"],
  ["faint", "blockquote-border-color list-marker-color checkbox-border-color"],

  // Code
  ["surface", "code-background"],
  ["variable", "code-normal"],
  ["comment", "code-comment"],
  ["punctuation", "code-{punctuation,operator}"],
  ["keyword", "code-{keyword,tag}"],
  ["function", "code-function"],
  ["string", "code-string"],
  ["property", "code-property"],
  ["constant", "code-value"],
  ["special", "code-important"],
];

/** Tokens Obsidian gives the same color as another kind. `.token` is reading view and `.cm-` is the editor. */
export const tokens = [
  ["variable", ".token.variable, .token.parameter, .cm-variable, .cm-variable-2"],
  ["type", ".token.class-name, .token.builtin, .cm-type, .cm-variable-3, .cm-builtin"],
  ["string", ".token.attr-value"],
  ["special", ".token.decorator, .token.annotation"],
  ["property", ".token.attr-name, .language-css .token.variable, .cm-attribute, .cm-property"],
  ["keyword", ".token.atrule"],
  ["constant", ".token.constant, .token.symbol, .cm-atom"],
  ["function", ".token.selector, .token.inserted, .cm-qualifier"],
  ["deleted", ".token.deleted"],
];

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

function toHsl(hex) {
  const [r, g, b] = channels(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const l = (max + min) / 2;
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  const s = d / (1 - Math.abs(2 * l - 1));
  return [(h * 60).toFixed(1), `${(s * 100).toFixed(1)}%`, `${(l * 100).toFixed(1)}%`];
}

const rgb = {
  red: "red",
  orange: "clay",
  yellow: "ochre",
  green: "sage",
  cyan: "eucalyptus",
  blue: "slate",
  purple: "mauve",
  pink: "rose",
};

export function createCss(palette, { name, version }) {
  const { ui, syntax } = palette.roles;
  const value = (color) => {
    const key = syntax[color] ?? color;
    return key in palette.dark ? `var(--uling-${key})` : key;
  };
  const block = (selector, entries) =>
    `${selector} {\n${entries.map(([key, val]) => `  ${key}: ${val};`).join("\n")}\n}`;
  const mode = (name) => {
    const hex = Object.fromEntries(Object.entries(palette[name]).map(([key, color]) => [key, toHex(color)]));
    const [h, s, l] = toHsl(hex[ui.primary]);
    return block(`.theme-${name}`, [
      ...Object.entries(hex).map(([key, color]) => [`--uling-${key}`, color]),
      // Kept as HSL so the accent color setting in Obsidian still works.
      ["--accent-h", h],
      ["--accent-s", s],
      ["--accent-l", l],
      ...Object.entries(rgb).map(([key, color]) => [`--color-${key}-rgb`, channels(hex[color]).join(", ")]),
    ]);
  };
  return (
    [
      `/* ${name} ${version}. Generated from palette.json. */`,
      mode("dark"),
      mode("light"),
      block(
        ".theme-dark,\n.theme-light",
        variables.flatMap(([color, keys]) => expand(keys).map((key) => [`--${key}`, value(color)])),
      ),
      ...tokens.map(([role, selectors]) => block(selectors.replaceAll(", ", ",\n"), [["color", value(role)]])),
    ].join("\n\n") + "\n"
  );
}

/** Obsidian needs the manifest in the root folder of the repository. */
export const manifest = JSON.parse(readFileSync(new URL("../../manifest.json", import.meta.url), "utf8"));

export const files = (palette) => ({ "theme.css": createCss(palette, manifest) });
