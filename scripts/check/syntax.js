// 1. Every standard token scope in every grammar Shiki bundles must reach a syntax role.
// 2. Nothing VS Code's Dark+ colors may end up plain in the samples, apart from variables. Bold or italic also counts.
import { readdirSync, readFileSync } from "node:fs";
import { bundledLanguages, createHighlighter } from "shiki";
import { createShikiTheme } from "../../src/shiki.js";
import { scopes } from "../../src/syntax.js";

// The TextMate roots that describe tokens. Others (meta, markup, grammar internals) are containers.
const standard = /^(comment|constant|entity|invalid|keyword|punctuation|storage|string|support|variable)\./;
const rules = Object.entries(scopes).flatMap(([role, list]) =>
  list.filter((s) => !s.includes(" ")).map((s) => [s, role]),
);
const roleOf = (scope) =>
  rules
    .filter(([rule]) => scope === rule || scope.startsWith(`${rule}.`))
    .sort((a, b) => b[0].length - a[0].length)[0]?.[1];

function collect(node, lang, found) {
  if (Array.isArray(node)) return node.forEach((n) => collect(n, lang, found));
  if (!node || typeof node !== "object") return;
  for (const key of ["name", "contentName"])
    if (typeof node[key] === "string")
      for (const scope of node[key].split(/\s+/))
        if (scope.includes(".")) (found.get(scope) ?? found.set(scope, new Set()).get(scope)).add(lang);
  for (const value of Object.values(node)) if (typeof value === "object") collect(value, lang, found);
}

export default async function check(palette) {
  const failures = [];
  const found = new Map();
  const grammars = new Map();
  for (const mod of await Promise.all(Object.values(bundledLanguages).map((load) => load())))
    for (const grammar of mod.default) grammars.set(grammar.name, grammar);
  for (const [name, g] of grammars) collect([g.patterns, g.repository, g.injections], name, found);

  const tokens = [...found].filter(([scope]) => standard.test(scope));
  const missing = tokens.filter(([scope]) => !roleOf(scope));

  failures.push(...missing.map(([scope, langs]) => `no role: ${scope} (${[...langs].slice(0, 4).join(", ")})`));

  const dir = new URL("../../preview/samples/", import.meta.url);
  const files = readdirSync(dir);
  const highlighter = await createHighlighter({
    themes: [createShikiTheme(palette), "dark-plus"],
    langs: files.map((f) => f.split(".").at(-1)),
  });
  const plainColor = `var(--uling-${palette.roles.syntax.variable})`;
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
        char.trim() && !styled && color === plainColor && !plainInDarkPlus.has(reference[i][1]),
    );
    if (plain.length)
      failures.push(
        `${file}: plain where Dark+ has color: ${plain
          .map(([c]) => c)
          .join("")
          .slice(0, 60)}`,
      );
  }

  return {
    summary: `${grammars.size} grammars and ${tokens.length} standard scopes covered, ${files.length} samples compared with Dark+`,
    failures,
  };
}
