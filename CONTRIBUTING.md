# Contributing

See [Develop](README.md#develop) in the README for the setup and everyday commands. Everything but the built plugin is in
`dev/`: with a `package.json` beside `plugin.yaml`, Hermes would offer to install its packages to everyone.

## How a theme becomes Hermes' colors

Lumis themes are for code: they give a background, a text color and syntax colors. `dev/src/palette.ts` makes the rest from
those: surfaces and borders are steps between background and text, the accent is the theme's first colorful syntax color
that doesn't read as an error, and red, yellow, green, blue, magenta and cyan are its own nearest ones. Text is moved
toward white or black where it would read below 4.5:1, code colors below 3:1, so a few themes look slightly stronger here
than in Neovim. `npm test` checks this for every theme.

Five Solarized variants leave their background to the terminal; they get Solarized's own (`dev/scripts/build-themes.mjs`).

Each theme is registered in Hermes' `themes` area. Two things a Hermes theme has no field for are done in its style sheet
(`customCSS`), which Hermes adds only while the theme shows:

- **Code colors.** Hermes always colors code with GitHub's themes, so the sheet finds each of GitHub's colors and replaces
  it. If code blocks show GitHub's colors after a Hermes update, compare `GITHUB` in `dev/src/palette.ts` with the themes in
  the `@pierre/highlights` version Hermes uses.
- **The accent of primary buttons**, status colors and quiet text, through Hermes' own CSS variables.

## A theme for light and one for dark

A Hermes theme has a light and a dark side, so the two themes picked in the gallery become one Hermes theme,
`lumis-pair-<agent>`, which is registered again on every pick. `dev/src/picks.ts` holds the rules.

## Updating the themes

`dev/src/themes.ts` and `licenses/` are generated from the `@lumis-sh/themes` package, so don't edit them by hand. To move to
a newer version, in `dev/`:

```sh
npm install --save-dev --save-exact --ignore-scripts @lumis-sh/themes@latest
npm run themes
npm test
npm run build
```

If the number of themes changed, update it in the README.

## Trying your changes in Hermes

Hermes loads `desktop/plugin.js`, so it is committed: run `npm run build` before each commit. Link your checkout, from
its root, and Hermes reloads the plugin on every build:

```sh
ln -s "$PWD" ~/.hermes/plugins/lumis-themes
```
