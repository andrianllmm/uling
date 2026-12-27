// Writes the file icon theme to vscode/icons.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createIconTheme, recolor } from "../src/icons.js";

const url = (path) => new URL(`../${path}`, import.meta.url);
const material = "node_modules/material-icon-theme";
const palette = JSON.parse(readFileSync(url("palette.json"), "utf8"));
const { theme, files } = createIconTheme(JSON.parse(readFileSync(url(`${material}/dist/material-icons.json`), "utf8")));

rmSync(url("vscode/icons"), { recursive: true, force: true });
for (const mode of ["dark", "light"]) mkdirSync(url(`vscode/icons/${mode}`), { recursive: true });
for (const [path, { mode, source }] of Object.entries(files))
  writeFileSync(
    url(`vscode/icons/${path}`),
    recolor(readFileSync(url(`${material}/icons/${source}`), "utf8"), palette[mode], mode, source.startsWith("folder")),
  );
writeFileSync(url("vscode/icons/uling-icons.json"), JSON.stringify(theme));
writeFileSync(url("vscode/icons/LICENSE"), readFileSync(url(`${material}/LICENSE`)));
console.log(`Built ${Object.keys(files).length} icons in vscode/icons`);
