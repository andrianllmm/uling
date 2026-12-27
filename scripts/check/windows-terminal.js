// Both schemes set every color Windows Terminal needs, as plain hex.
import { files } from "../../src/ports/windows-terminal.js";

export default async function check(palette) {
  const { schemes } = JSON.parse(files(palette)["uling.json"]);
  const failures = schemes.flatMap(({ name, ...colors }) => {
    const invalid = Object.entries(colors).filter(([, value]) => !/^#[0-9a-f]{6}$/.test(value));
    const count = Object.keys(colors).length;
    return [
      ...invalid.map(([key, value]) => `${name}: ${key} is ${value}`),
      ...(count === 20 ? [] : [`${name}: ${count} colors, needs 20`]),
    ];
  });
  return { summary: `${schemes.length} schemes checked`, failures };
}
