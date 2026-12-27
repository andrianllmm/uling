import { scopes, tokenColors } from "./syntax.js";

// Shiki needs hex colors, so each role gets a placeholder that is swapped for a CSS variable.
const roles = Object.keys(scopes);
export const placeholder = (role) => `#0000${(roles.indexOf(role) + 16).toString(16)}`;

/** Uling as a Shiki theme with placeholder colors. `colorReplacements` turns them into CSS variables (`--syn-<role>`). */
export const theme = {
  name: "uling",
  type: "dark",
  colors: { "editor.background": "#000000", "editor.foreground": placeholder("variable") },
  tokenColors: tokenColors(placeholder),
};

export const colorReplacements = Object.fromEntries(roles.map((role) => [placeholder(role), `var(--syn-${role})`]));
