// Writes the website files to web/.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createGiscusTheme, createShikiTheme, createVariables } from "../src/web.js";

const url = (path) => new URL(`../${path}`, import.meta.url);
const palette = JSON.parse(readFileSync(url("palette.json"), "utf8"));
const files = {
  "uling.css": createVariables(palette),
  "shiki.json": JSON.stringify(createShikiTheme(palette), null, 2) + "\n",
  "giscus-dark.css": createGiscusTheme(palette, "dark"),
  "giscus-light.css": createGiscusTheme(palette, "light"),
};

mkdirSync(url("web/"), { recursive: true });
for (const [name, content] of Object.entries(files)) writeFileSync(url(`web/${name}`), content);
console.log(`Built ${Object.keys(files).length} files in web`);
