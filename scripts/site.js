import { readFileSync } from "node:fs";
import { codeToHtml } from "shiki";
import { groupColors, hexColors } from "../src/palette.js";
import { files as webFiles } from "../src/ports/web.js";
import { createShikiTheme } from "../src/shiki.js";

const url = "https://uling.andrianllmm.dev/";
const repo = "https://github.com/andrianllmm/uling";

const samples = [
  ["Python", "train.py"],
  ["Rust", "parser.rs"],
  ["TypeScript", "search.tsx"],
  ["Go", "server.go"],
  ["CSS", "card.css"],
];

// Name, description and where to install it.
const ports = [
  [
    "VS Code",
    "Dark and light themes, with matching file icons",
    "https://marketplace.visualstudio.com/items?itemName=andrianllmm.uling-theme",
  ],
  ["Obsidian", "Follows your vault’s mode and accent color", "https://community.obsidian.md/themes/uling"],
  ["Windows Terminal", "Dark and light color schemes", `${repo}#windows-terminal`],
  ["Websites", "CSS variables, and themes for Shiki and Giscus", `${repo}#websites`],
];

const read = (path, encoding) => readFileSync(new URL(`../${path}`, import.meta.url), encoding);
const font = (pkg) => read(`node_modules/@fontsource-variable/${pkg}/files/${pkg}-latin-wght-normal.woff2`);

/** Returns the website's files, by path. */
export async function createSite(palette) {
  const { neutrals, accents } = groupColors(palette);
  const [dark, light] = [hexColors(palette, "dark"), hexColors(palette, "light")];
  const theme = createShikiTheme(palette);
  const web = webFiles(palette);

  const tab = ([language], i) =>
    `<button type="button" role="tab" id="tab-${i}" aria-controls="panel-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${language}</button>`;
  const panel = async ([, file], i) => {
    const code = read(`preview/samples/${file}`, "utf8").trimEnd();
    const html = await codeToHtml(code, { lang: file.split(".").at(-1), theme });
    return `<div class="panel${i === 0 ? " active" : ""}" role="tabpanel" id="panel-${i}" aria-labelledby="tab-${i}">${html}</div>`;
  };
  const swatch = (name) =>
    `<button class="swatch" type="button"><svg viewBox="0 0 256 256" aria-hidden="true">` +
    `<path fill="var(--uling-${name})" d="M128 8 231.92 68V188L128 248 24.08 188V68Z" /></svg>${name}` +
    `<code class="dark-only">${dark[name]}</code><code class="light-only">${light[name]}</code></button>`;
  const port = ([name, description, href]) =>
    `<li><a href="${href}"><b>${name}</b><span>${description}</span><span aria-hidden="true">→</span></a></li>`;

  const values = {
    URL: url,
    REPO: repo,
    TABS: samples.map(tab).join("\n"),
    PANELS: (await Promise.all(samples.map(panel))).join("\n"),
    ACCENTS: accents.map(swatch).join("\n"),
    NEUTRALS: neutrals.map(swatch).join("\n"),
    PORTS: ports.map(port).join("\n"),
  };
  return {
    "index.html": read("site/index.html", "utf8").replace(/\{\{(\w+)\}\}/g, (_, key) => values[key]),
    "style.css": read("site/style.css"),
    "script.js": read("site/script.js"),
    "uling.css": web["uling.css"],
    // Giscus loads its theme from a public URL, so sites can use these directly.
    "giscus-dark.css": web["giscus-dark.css"],
    "giscus-light.css": web["giscus-light.css"],
    "logo.svg": read("assets/logo.svg"),
    "fonts/geist.woff2": font("geist"),
    "fonts/geist-mono.woff2": font("geist-mono"),
    ...Object.fromEntries(
      ["banner", "vscode-dark", "vscode-light"].map((name) => [
        `images/${name}.png`,
        read(`assets/images/${name}.png`),
      ]),
    ),
  };
}
