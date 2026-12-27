# Uling

![Uling: warm, quiet colors on charcoal-black](assets/images/banner.png)

Warm, quiet colors on charcoal-black. Includes a light mode. _Uling_ is Tagalog for charcoal.

[uling.andrianllmm.dev](https://uling.andrianllmm.dev)

## Install

### VS Code

| Uling                                              | Uling Light                                               |
| -------------------------------------------------- | --------------------------------------------------------- |
| ![VS Code in Uling](assets/images/vscode-dark.png) | ![VS Code in Uling Light](assets/images/vscode-light.png) |

Install [Uling](https://marketplace.visualstudio.com/items?itemName=andrianllmm.uling-theme) from the Marketplace, or run:

```sh
code --install-extension andrianllmm.uling-theme
```

Then run **Preferences: Color Theme** from the Command Palette and pick **Uling** or **Uling Light**. For matching file icons, run **Preferences: File Icon Theme** and pick **Uling Icons**.

![Uling Icons in dark and light](assets/images/icons.png)

### Obsidian

![A note in Uling](assets/images/obsidian.png)

Install [Uling](https://community.obsidian.md/themes/uling) from the community themes: open **Settings → Appearance**, select **Manage** next to **Themes**, and search for **Uling**. It follows the vault's light or dark mode, and your own accent color still works.

### Windows Terminal

Copy `ports/windows-terminal/uling.json` to `%LOCALAPPDATA%\Microsoft\Windows Terminal\Fragments\Uling\` and restart Windows Terminal. Then open **Settings → Defaults → Appearance** and pick **Uling** or **Uling Light** as the color scheme.

### Websites

Copy what you need from `ports/web/`:

- `uling.css`: every color as a CSS variable, such as `--uling-sage`. It's light by default, and dark inside `.dark` or `[data-theme="dark"]`.
- `shiki.json`: a [Shiki](https://shiki.style) theme for code blocks. It uses the variables in `uling.css`, so load both.
- `giscus-dark.css` and `giscus-light.css`: themes for [Giscus](https://giscus.app) comments. Use `https://uling.andrianllmm.dev/giscus-dark.css` or `giscus-light.css` as the Giscus theme, or host your own copy.

## Design

- **Black and warm.** Pure black, warm grays, and pale colors drawn from plants, clay and stone.
- **Color with purpose.** Variables stay in the text color and punctuation is dimmed, so functions, strings and types stand out.
- **Readable.** Text and accents have at least 4.5:1 contrast on the main backgrounds. Only `faint`, used for punctuation and line numbers, goes lower.
- **Consistent across languages.** Every standard token scope in the grammars bundled with [Shiki](https://shiki.style) has a role.

## Colors

<!-- colors:start -->

| Color      | Dark                                                             | Light                                                             |
| ---------- | ---------------------------------------------------------------- | ----------------------------------------------------------------- |
| bg         | <img src="assets/colors/dark/bg.svg" alt="" /> `#000000`         | <img src="assets/colors/light/bg.svg" alt="" /> `#fcfcfa`         |
| surface    | <img src="assets/colors/dark/surface.svg" alt="" /> `#0f0e0c`    | <img src="assets/colors/light/surface.svg" alt="" /> `#f6f4f1`    |
| raised     | <img src="assets/colors/dark/raised.svg" alt="" /> `#191715`     | <img src="assets/colors/light/raised.svg" alt="" /> `#eeede9`     |
| line       | <img src="assets/colors/dark/line.svg" alt="" /> `#1c1f19`       | <img src="assets/colors/light/line.svg" alt="" /> `#dfe4da`       |
| selection  | <img src="assets/colors/dark/selection.svg" alt="" /> `#2f3926`  | <img src="assets/colors/light/selection.svg" alt="" /> `#c5d3b8`  |
| border     | <img src="assets/colors/dark/border.svg" alt="" /> `#2b2826`     | <img src="assets/colors/light/border.svg" alt="" /> `#e1dfdb`     |
| faint      | <img src="assets/colors/dark/faint.svg" alt="" /> `#6f6b67`      | <img src="assets/colors/light/faint.svg" alt="" /> `#83807b`      |
| comment    | <img src="assets/colors/dark/comment.svg" alt="" /> `#948e86`    | <img src="assets/colors/light/comment.svg" alt="" /> `#68625b`    |
| muted      | <img src="assets/colors/dark/muted.svg" alt="" /> `#a8a49e`      | <img src="assets/colors/light/muted.svg" alt="" /> `#5e5a55`      |
| text       | <img src="assets/colors/dark/text.svg" alt="" /> `#e4e1da`       | <img src="assets/colors/light/text.svg" alt="" /> `#1d1a17`       |
| sage       | <img src="assets/colors/dark/sage.svg" alt="" /> `#a7c193`       | <img src="assets/colors/light/sage.svg" alt="" /> `#506a34`       |
| eucalyptus | <img src="assets/colors/dark/eucalyptus.svg" alt="" /> `#83b09e` | <img src="assets/colors/light/eucalyptus.svg" alt="" /> `#25685b` |
| rose       | <img src="assets/colors/dark/rose.svg" alt="" /> `#d8969d`       | <img src="assets/colors/light/rose.svg" alt="" /> `#9b4851`       |
| clay       | <img src="assets/colors/dark/clay.svg" alt="" /> `#ddb08e`       | <img src="assets/colors/light/clay.svg" alt="" /> `#93532d`       |
| ochre      | <img src="assets/colors/dark/ochre.svg" alt="" /> `#dcc58f`      | <img src="assets/colors/light/ochre.svg" alt="" /> `#7b6115`      |
| slate      | <img src="assets/colors/dark/slate.svg" alt="" /> `#8aaabd`      | <img src="assets/colors/light/slate.svg" alt="" /> `#3d667e`      |
| mauve      | <img src="assets/colors/dark/mauve.svg" alt="" /> `#b8a1c3`      | <img src="assets/colors/light/mauve.svg" alt="" /> `#775079`      |
| red        | <img src="assets/colors/dark/red.svg" alt="" /> `#e66e68`        | <img src="assets/colors/light/red.svg" alt="" /> `#ba2b28`        |

<!-- colors:end -->

## Syntax

| Color      | Used for                                       |
| ---------- | ---------------------------------------------- |
| text       | Variables, parameters                          |
| faint      | Punctuation, operators                         |
| comment    | Comments, quotes                               |
| eucalyptus | Keywords, tags                                 |
| rose       | Declarations, modifiers                        |
| sage       | Functions, headings, added lines               |
| clay       | Strings                                        |
| ochre      | Properties, attributes, changed lines          |
| mauve      | Numbers, constants, regex, escapes, decorators |
| slate      | Types, classes, namespaces, links              |
| red        | Errors, removed lines                          |

## Structure

- `palette.json`: every color, as OKLCH `[lightness, chroma, hue]`, and the role each one plays.
- `src/`: turns the palette into themes. `syntax.js` maps code to syntax roles for every port.
- `src/ports/`: one module per app, mapping its settings to the palette.
- `ports/`: the themes themselves, ready to install. Everything here is generated, except the VS Code extension's `package.json`, `README.md`, `LICENSE` and `icon.png`.
- `scripts/`: the build, and a check for each port. `scripts/check/reference/` lists the settings each app supports.
- `preview/`: the preview page and its code samples.
- `site/`: the website.
- `manifest.json`: for Obsidian, which needs it in the root folder.

## Development

Requires Node.js 24 or later.

```sh
npm install
npm run build
```

This runs every check, then writes the ports, `dist/preview.html`, the website in `dist/site/` and the color table above.

- `npm run check` runs the checks alone. Add names to run only some, as in `npm run check vscode web`.
- `node scripts/build.js obsidian` builds a single port without the checks.
- `npm run package` builds the VS Code extension as `dist/uling.vsix`.
- `npm run format` formats the code.

To add a port, create a module in `src/ports/` that exports `files(palette)`, list it in `src/ports/index.js`, and add a check in `scripts/check/`.

## License

[MIT](LICENSE). File icons are adapted from the [Material Icon Theme](https://github.com/material-extensions/vscode-material-icon-theme), also MIT.
