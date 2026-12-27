// Every port has a `files(palette)` function that returns the files to write in `ports/<name>`, by path.
import * as obsidian from "./obsidian.js";
import * as vscode from "./vscode/index.js";
import * as web from "./web.js";
import * as windowsTerminal from "./windows-terminal.js";

export const ports = { vscode, obsidian, web, "windows-terminal": windowsTerminal };
