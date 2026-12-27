// Builds the Windows Terminal color schemes from the VS Code terminal colors, so both terminals match.
import { createTheme } from "./vscode/theme.js";

const names = ["black", "red", "green", "yellow", "blue", "purple", "cyan", "white"];
const vscodeName = (name) => (name === "purple" ? "Magenta" : name[0].toUpperCase() + name.slice(1));

function createScheme(palette, mode, name) {
  const { colors } = createTheme(palette, mode);
  return {
    name,
    background: colors["terminal.background"],
    foreground: colors["terminal.foreground"],
    cursorColor: colors["terminalCursor.foreground"],
    selectionBackground: colors["terminal.selectionBackground"],
    ...Object.fromEntries(names.map((color) => [color, colors[`terminal.ansi${vscodeName(color)}`]])),
    ...Object.fromEntries(
      names.map((color) => [
        `bright${vscodeName(color).replace("Magenta", "Purple")}`,
        colors[`terminal.ansiBright${vscodeName(color)}`],
      ]),
    ),
  };
}

/** A Windows Terminal fragment, which adds the schemes without editing the user's settings. */
const createFragment = (palette) => ({
  schemes: [createScheme(palette, "dark", "Uling"), createScheme(palette, "light", "Uling Light")],
});

export const files = (palette) => ({ "uling.json": JSON.stringify(createFragment(palette), null, 2) + "\n" });
