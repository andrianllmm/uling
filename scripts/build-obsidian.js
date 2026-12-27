// Writes the Obsidian theme to obsidian/theme.css.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createCss } from "../src/obsidian.js";

const url = (path) => new URL(`../${path}`, import.meta.url);
const read = (path) => JSON.parse(readFileSync(url(path), "utf8"));

mkdirSync(url("obsidian/"), { recursive: true });
writeFileSync(url("obsidian/theme.css"), createCss(read("palette.json"), read("manifest.json")));
console.log("Built obsidian/theme.css");
