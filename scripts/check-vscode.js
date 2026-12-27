// 1. Every color in VS Code's reference is set once, or listed as deliberately unset.
// 2. Colors VS Code requires to be see-through are.
// 3. Text is readable on the surface it appears on.
import { readFileSync } from "node:fs";
import { contrast } from "../src/color.js";
import { createTheme, expand } from "../src/vscode.js";
import { unset, workbench } from "../src/workbench.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const palette = JSON.parse(read("../palette.json"));
// From https://code.visualstudio.com/api/references/theme-color
const reference = new Set(read("vscode-colors.txt").trim().split("\n"));
const set = workbench.flatMap(([, keys]) => expand(keys));
const known = new Set([...set, ...unset]);
const failures = [
  ...[...reference].filter((key) => !known.has(key)).map((key) => `not covered: ${key}`),
  ...[...known].filter((key) => !reference.has(key)).map((key) => `not a VS Code color: ${key}`),
  ...set.filter((key, i) => set.indexOf(key) !== i).map((key) => `set twice: ${key}`),
];

const translucent = expand(
  "editor.{inactiveSelectionBackground,selectionHighlightBackground,wordHighlightBackground,wordHighlightStrongBackground} " +
    "editor.{wordHighlightTextBackground,findMatchHighlightBackground,findRangeHighlightBackground,hoverHighlightBackground} " +
    "editor.{rangeHighlightBackground,symbolHighlightBackground,foldBackground} " +
    "editorOverviewRuler.{findMatchForeground,rangeHighlightForeground,selectionHighlightForeground} " +
    "editorOverviewRuler.{wordHighlightForeground,wordHighlightStrongForeground,wordHighlightTextForeground} " +
    "{editorError,editorWarning,editorInfo}.background " +
    "diffEditor.{insertedTextBackground,removedTextBackground,insertedLineBackground,removedLineBackground} " +
    "merge.{currentHeaderBackground,currentContentBackground,incomingHeaderBackground,incomingContentBackground} " +
    "merge.{commonContentBackground,commonHeaderBackground} terminal.{findMatchBackground,findMatchHighlightBackground}",
);

// Foreground, background, minimum contrast.
const pairs = [
  ["editor.foreground", "editor.background", 7],
  ["sideBar.foreground", "sideBar.background", 4.5],
  ["statusBar.foreground", "statusBar.background", 4.5],
  ["statusBar.debuggingForeground", "statusBar.debuggingBackground", 4.5],
  ["statusBarItem.remoteForeground", "statusBarItem.remoteBackground", 4.5],
  ["statusBarItem.errorForeground", "statusBarItem.errorBackground", 4.5],
  ["statusBarItem.warningForeground", "statusBarItem.warningBackground", 4.5],
  ["tab.activeForeground", "tab.activeBackground", 7],
  ["tab.inactiveForeground", "tab.inactiveBackground", 4.5],
  ["activityBar.inactiveForeground", "activityBar.background", 3],
  ["list.activeSelectionForeground", "list.activeSelectionBackground", 7],
  ["list.highlightForeground", "list.activeSelectionBackground", 4.5],
  ["button.foreground", "button.background", 4.5],
  ["button.foreground", "button.hoverBackground", 4.5],
  ["button.secondaryForeground", "button.secondaryBackground", 4.5],
  ["badge.foreground", "badge.background", 4.5],
  ["input.placeholderForeground", "input.background", 4.5],
  ["menu.foreground", "menu.background", 7],
  ["editorSuggestWidget.foreground", "editorSuggestWidget.background", 4.5],
  ["editorHoverWidget.foreground", "editorHoverWidget.background", 7],
  ["debugView.exceptionLabelForeground", "debugView.exceptionLabelBackground", 4.5],
  ...["Red", "Green", "Yellow", "Blue", "Magenta", "Cyan", "White"].flatMap((name) => [
    [`terminal.ansi${name}`, "terminal.background", 4.5],
    [`terminal.ansiBright${name}`, "terminal.background", name === "White" ? 3 : 4.5],
  ]),
  ["terminal.ansiBrightBlack", "terminal.background", 4.5],
];
for (const mode of ["dark", "light"]) {
  const { colors } = createTheme(palette, mode);
  for (const key of translucent) if (colors[key].length !== 9) failures.push(`${mode}: ${key} must not be opaque`);
  for (const [fg, bg, min] of pairs) {
    const ratio = contrast(colors[fg], colors[bg]);
    if (ratio < min) failures.push(`${mode}: ${fg} on ${bg} is ${ratio.toFixed(1)}:1, below ${min}:1`);
  }
}
console.log(`${set.length} VS Code colors set, ${unset.length} left to VS Code, ${pairs.length} text pairs checked`);

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
