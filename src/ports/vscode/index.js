import { iconFiles } from "./icons.js";
import { createTheme } from "./theme.js";

const json = (value) => JSON.stringify(value, null, 2) + "\n";

export const files = (palette) => ({
  "themes/uling.json": json(createTheme(palette, "dark")),
  "themes/uling-light.json": json(createTheme(palette, "light")),
  ...iconFiles(palette),
});
