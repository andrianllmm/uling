import { tokenColors } from "./syntax.js";

/** A Shiki theme whose colors are CSS variables (`--uling-<color>`), so code follows the page's mode. */
export const createShikiTheme = ({ roles }) => ({
  name: "uling",
  type: "dark",
  colors: { "editor.background": "var(--uling-bg)", "editor.foreground": "var(--uling-text)" },
  tokenColors: tokenColors((role) => `var(--uling-${roles.syntax[role]})`),
});
