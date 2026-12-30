# Hermes Lumis Themes

A theme picker for [Hermes](https://github.com/NousResearch/hermes-agent) with the 200+ color themes provided by
[Lumis](https://lumis.sh).

Applies styles to the whole interface: buttons, dialogs, sidebar, chat history, code blocks, and all. For Hermes Desktop
and the Webapp.

![Demo: Hermes switching between Lumis themes, then the theme gallery](screenshots/demo.gif)

## Features

- 231 themes from Neovim. [See the full list](https://docs.lumis.sh/reference/themes)
- Styles the interface: buttons, dialogs, menus, sidebar and tabs
- Styles your chats: messages, code blocks, diffs, tables and links
- Styles the built-in terminal
- Separate themes for light and dark, so Hermes can still follow your device
- Searchable gallery, plus Hermes' own command palette with a live preview
- A theme per agent, like Hermes' own themes

## Install

1. In Hermes, open **Hermes Market → Plugins** (**Capabilities → Plugins** in the classic interface).
2. Click **+** and paste `https://github.com/leandrocp/hermes-lumis-themes`.
3. Under **Installed**, open **lumis-themes** and switch it on.

Install it in the app you look at: Hermes Desktop loads plugins from its own computer, even when its agents run on
another one.

If Hermes runs on this computer, the terminal can do the first two steps:

```sh
hermes plugins install leandrocp/hermes-lumis-themes --enable
```

## Quick start

1. Press `Ctrl+K` (`Cmd+K` on a Mac) and choose **Color themes…**.
2. Type a name, like `tokyo`.
3. Click a theme to apply it.

Pick a dark theme while you're in light mode and Hermes switches to dark for you, and the other way round. Set the color
mode to **Auto** and each of your two themes shows when your device is on its side. To get the original colors back,
choose **Hermes default**.

In a hurry? Type a theme's name straight into `Ctrl+K`: moving over a theme previews it, `Enter` applies it. A theme
picked there shows in both light and dark.

## Good to know

- Hermes loads plugins after it starts, so its own colors show for about a second first.
- An accent you pick in Hermes' appearance settings wins over the theme's.
- The terminal interface (`hermes`, `hermes --tui`) and the phone app keep their own colors.

## Develop

```sh
cd dev
npm install --ignore-scripts
npm run format
npm run check
npm test
npm run build         # writes ../desktop/plugin.js, the file Hermes loads
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for how themes are turned into Hermes' colors, how to update them, and how to try
your changes in Hermes.

## Licenses

The plugin is released under the [MIT license](LICENSE).

The theme colors come from their original Neovim plugins, each under its own license. See
[licenses/NOTICE.md](licenses/NOTICE.md) for the full list.
