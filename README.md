# Uling

Warm, quiet colors on charcoal-black. Includes a light mode. _Uling_ is Tagalog for charcoal.

## Install

### VS Code

```sh
npm install
npm run package
code --install-extension dist/uling.vsix
```

Then run **Preferences: Color Theme** from the Command Palette and pick **Uling** or **Uling Light**. For matching file icons, run **Preferences: File Icon Theme** and pick **Uling Icons**.

### Obsidian

Copy `manifest.json` and `ports/obsidian/theme.css` to `.obsidian/themes/Uling/` in your vault. Then open **Settings → Appearance** and pick **Uling** under **Themes**. It follows the vault's light or dark mode, and your own accent color still works.

### Windows Terminal

Copy `ports/windows-terminal/uling.json` to `%LOCALAPPDATA%\Microsoft\Windows Terminal\Fragments\Uling\` and restart Windows Terminal. Then open **Settings → Defaults → Appearance** and pick **Uling** or **Uling Light** as the color scheme.

### Websites

Copy what you need from `ports/web/`:

- `uling.css`: every color as a CSS variable, such as `--uling-sage`. It's light by default, and dark inside `.dark` or `[data-theme="dark"]`.
- `shiki.json`: a [Shiki](https://shiki.style) theme for code blocks. It uses the variables in `uling.css`, so load both.
- `giscus-dark.css` and `giscus-light.css`: themes for [Giscus](https://giscus.app) comments. Host them at a public URL and use it as the Giscus theme.

## Design

- **Black and warm.** Pure black, warm grays, and pale colors drawn from plants, clay and stone.
- **Color with purpose.** Variables stay in the text color and punctuation is dimmed, so functions, strings and types stand out.
- **Readable.** Text and accents have at least 4.5:1 contrast on the main backgrounds. Only `faint`, used for punctuation and line numbers, goes lower.
- **Consistent across languages.** Every standard token scope in the grammars bundled with [Shiki](https://shiki.style) has a role.

## Colors

<!-- colors:start -->

| Color      | Dark      | Light     |
| ---------- | --------- | --------- |
| bg         | `#000000` | `#fcfcfa` |
| surface    | `#0f0e0c` | `#f6f4f1` |
| raised     | `#191715` | `#eeede9` |
| line       | `#1c1f19` | `#dfe4da` |
| selection  | `#2f3926` | `#c5d3b8` |
| border     | `#2b2826` | `#e1dfdb` |
| faint      | `#6f6b67` | `#83807b` |
| comment    | `#948e86` | `#68625b` |
| muted      | `#a8a49e` | `#5e5a55` |
| text       | `#e4e1da` | `#1d1a17` |
| sage       | `#a7c193` | `#506a34` |
| eucalyptus | `#83b09e` | `#25685b` |
| rose       | `#d8969d` | `#9b4851` |
| clay       | `#ddb08e` | `#93532d` |
| ochre      | `#dcc58f` | `#7b6115` |
| slate      | `#8aaabd` | `#3d667e` |
| mauve      | `#b8a1c3` | `#775079` |
| red        | `#e66e68` | `#ba2b28` |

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
- `manifest.json`: for Obsidian, which needs it in the root folder.

## Development

Requires Node.js 24 or later.

```sh
npm install
npm run build
```

This runs every check, then writes the ports, `dist/preview.html` and the color table above.

- `npm run check` runs the checks alone. Add names to run only some, as in `npm run check vscode web`.
- `node scripts/build.js obsidian` builds a single port without the checks.
- `npm run format` formats the code.

To add a port, create a module in `src/ports/` that exports `files(palette)`, list it in `src/ports/index.js`, and add a check in `scripts/check/`.

## License

[MIT](LICENSE). File icons are adapted from the [Material Icon Theme](https://github.com/material-extensions/vscode-material-icon-theme), also MIT.
