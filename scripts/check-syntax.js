// 1. Every standard token scope in every grammar Shiki bundles must reach a syntax role.
// 2. Nothing VS Code's Dark+ colors may end up plain in the samples, apart from variables. Bold or italic also counts.
import { readdirSync, readFileSync } from "node:fs";
import { bundledLanguages, createHighlighter } from "shiki";
import { placeholder, theme } from "../src/shiki.js";
import { scopes } from "../src/syntax.js";

// The TextMate roots that describe tokens. Others (meta, markup, grammar internals) are containers.
const standard = /^(comment|constant|entity|invalid|keyword|punctuation|storage|string|support|variable)\./;
const failures = [];
const rules = Object.entries(scopes).flatMap(([role, list]) =>
  list.filter((s) => !s.includes(" ")).map((s) => [s, role]),
);
const roleOf = (scope) =>
  rules
    .filter(([rule]) => scope === rule || scope.startsWith(`${rule}.`))
    .sort((a, b) => b[0].length - a[0].length)[0]?.[1];

const found = new Map();
function collect(node, lang) {
  if (Array.isArray(node)) return node.forEach((n) => collect(n, lang));
  if (!node || typeof node !== "object") return;
  for (const key of ["name", "contentName"])
    if (typeof node[key] === "string")
      for (const scope of node[key].split(/\s+/))
        if (scope.includes(".")) (found.get(scope) ?? found.set(scope, new Set()).get(scope)).add(lang);
  for (const value of Object.values(node)) if (typeof value === "object") collect(value, lang);
}

const grammars = new Map();
for (const mod of await Promise.all(Object.values(bundledLanguages).map((load) => load())))
  for (const grammar of mod.default) grammars.set(grammar.name, grammar);
for (const [name, g] of grammars) collect([g.patterns, g.repository, g.injections], name);

const tokens = [...found].filter(([scope]) => standard.test(scope));
const missing = tokens.filter(([scope]) => !roleOf(scope));
console.log(`${grammars.size} grammars, ${tokens.length} standard scopes, ${missing.length} without a role`);

const families = new Map();
for (const [scope, langs] of missing) {
  const family = scope.split(".").slice(0, 2).join(".");
  const entry =
    families.get(family) ?? families.set(family, { count: 0, langs: new Set(), example: scope }).get(family);
  entry.count++;
  langs.forEach((l) => entry.langs.add(l));
}
for (const [family, { count, langs, example }] of [...families]
  .sort((a, b) => b[1].count - a[1].count)
  .slice(0, +(process.env.TOP ?? 10)))
  console.log(`  ${count} ${family} (${[...langs].slice(0, 4).join(", ")}) e.g. ${example}`);

if (missing.length) failures.push(`${missing.length} scopes have no role`);

const dir = new URL("../preview/samples/", import.meta.url);
const files = readdirSync(dir);
const highlighter = await createHighlighter({
  themes: [theme, "dark-plus"],
  langs: files.map((f) => f.split(".").at(-1)),
});
const plainInDarkPlus = new Set(["#d4d4d4", "#9cdcfe", "#4fc1ff"]);
for (const file of files) {
  const code = readFileSync(new URL(file, dir), "utf8");
  const colors = (name) =>
    highlighter
      .codeToTokensBase(code, { lang: file.split(".").at(-1), theme: name })
      .flatMap((line) => [...line, { content: "\n" }])
      .flatMap((token) => [...token.content].map((char) => [char, token.color?.toLowerCase(), token.fontStyle > 0]));
  const [ours, reference] = [colors("uling"), colors("dark-plus")];
  const plain = ours.filter(
    ([char, color, styled], i) =>
      char.trim() && !styled && color === placeholder("variable") && !plainInDarkPlus.has(reference[i][1]),
  );
  if (plain.length)
    failures.push(
      `${file}: plain where Dark+ has color: ${plain
        .map(([c]) => c)
        .join("")
        .slice(0, 60)}`,
    );
}
console.log(`${files.length} samples compared with Dark+`);

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
