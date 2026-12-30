// The Lumis themes, read from the generated lines, and everything Hermes is painted with, made from one theme's colors.

import { alpha, BLACK, mix, readable, rgbOf, tint, tintable, WHITE } from "./colors.ts";
import { THEME_LINES } from "./themes.ts";

export type Appearance = "light" | "dark";

/** A theme's colors, each `#rrggbb`. */
const COLORS = [
	"background",
	"foreground",
	"comment",
	"keyword",
	"function",
	"string",
	"number",
	"type",
	"variable",
	"punctuation",
	"accent",
	"red",
	"yellow",
	"green",
	"blue",
	"magenta",
	"cyan",
] as const;

export type LumisTheme = {
	readonly id: string;
	readonly label: string;
	readonly appearance: Appearance;
	readonly colors: Readonly<Record<(typeof COLORS)[number], string>>;
};

function readTheme(line: string): LumisTheme {
	const [id = "", label = "", appearance, colors = ""] = line.split("|");
	const hexes = colors.split(" ");
	return {
		id,
		label,
		appearance: appearance === "light" ? "light" : "dark",
		// The generator writes every color of every theme, in `COLORS`' order.
		colors: Object.fromEntries(COLORS.map((name, at) => [name, `#${hexes[at]}`])) as LumisTheme["colors"],
	};
}

/** Every theme, by id's order. */
export const THEMES: readonly LumisTheme[] = THEME_LINES.split("\n").map(readTheme);

const BY_ID = new Map(THEMES.map((theme) => [theme.id, theme]));

export const themeOf = (id: string): LumisTheme | undefined => BY_ID.get(id);

/** Body text's least contrast, and that of large shapes, borders and code colors (WCAG AA). */
const TEXT = 4.5;
const SHAPE = 3;

export type Paint = {
	/** Hermes' own theme fields (`DesktopThemeColors`). */
	readonly colors: Readonly<Record<string, string>>;
	/** The built-in terminal's colors. */
	readonly terminal: Readonly<Record<string, string>>;
	/** Code colors, by the role Hermes' highlighter gives a token. */
	readonly code: Readonly<Record<CodeRole, string>>;
	/** CSS variables for what the theme fields don't reach. */
	readonly variables: Readonly<Record<string, string>>;
};

/** Everything Hermes is painted with in `theme`. */
export function paintOf(theme: LumisTheme): Paint {
	const { colors } = theme;
	const { background: canvas, foreground } = colors;
	const dark = theme.appearance === "dark";
	const step = (share: number) => mix(canvas, foreground, share);
	// Text stands on the canvas and on fills: what reads on the strongest resting fill reads on both.
	const fill = step(0.09);
	// A tint's limit: a diff's lines.
	const line = tintable(fill, 0.013);
	const text = readable(foreground, line, TEXT);
	const muted = (share: number) => readable(mix(text, canvas, share), line, TEXT);
	// What is written on a strong fill, beyond the canvas: a fill that reads on the canvas carries it.
	const onFill = dark ? mix(canvas, BLACK, 0.6) : mix(canvas, WHITE, 0.7);
	const ink = (color: string) => readable(color, line, TEXT);
	const strong = (color: string) => readable(ink(color), onFill, TEXT);
	const code = (color: string) => readable(color, line, SHAPE);
	const accent = strong(colors.accent);
	const red = strong(colors.red);
	const soft = mix(canvas, accent, 0.14);
	const bubble = tint(canvas, accent, line, 0.09);
	const added = tint(canvas, colors.green, line, 0.17);
	const removed = tint(canvas, colors.red, line, 0.17);
	const bright = (color: string) => mix(readable(color, canvas, SHAPE), dark ? WHITE : BLACK, 0.15);
	const ansi = (color: string) => readable(color, canvas, SHAPE);

	return {
		colors: {
			background: canvas,
			foreground: text,
			card: step(0.04),
			cardForeground: text,
			muted: fill,
			mutedForeground: muted(0.28),
			popover: step(0.05),
			popoverForeground: text,
			primary: accent,
			primaryForeground: onFill,
			secondary: fill,
			secondaryForeground: text,
			accent: soft,
			accentForeground: readable(text, soft, TEXT),
			border: step(0.17),
			input: step(0.17),
			ring: accent,
			midground: accent,
			midgroundForeground: onFill,
			composerRing: accent,
			destructive: red,
			destructiveForeground: onFill,
			sidebarBackground: step(0.03),
			sidebarBorder: step(0.12),
			userBubble: bubble,
			userBubbleBorder: step(0.17),
		},
		terminal: {
			foreground: text,
			cursor: accent,
			selectionBackground: alpha(accent, 0.3),
			black: dark ? step(0.12) : text,
			red: ansi(colors.red),
			green: ansi(colors.green),
			yellow: ansi(colors.yellow),
			blue: ansi(colors.blue),
			magenta: ansi(colors.magenta),
			cyan: ansi(colors.cyan),
			white: dark ? text : ansi(step(0.5)),
			brightBlack: ansi(colors.comment),
			brightRed: bright(colors.red),
			brightGreen: bright(colors.green),
			brightYellow: bright(colors.yellow),
			brightBlue: bright(colors.blue),
			brightMagenta: bright(colors.magenta),
			brightCyan: bright(colors.cyan),
			brightWhite: dark ? mix(text, WHITE, 0.4) : ansi(step(0.6)),
		},
		code: {
			text: code(text),
			comment: code(colors.comment),
			keyword: code(colors.keyword),
			function: code(colors.function),
			string: code(colors.string),
			constant: code(colors.number),
			type: code(colors.type),
			tag: code(colors.keyword),
			invalid: code(colors.red),
		},
		variables: {
			// Hermes blends a theme's surfaces toward its own gray: show them as they are.
			"theme-mix-chrome": "100%",
			"theme-mix-card": "100%",
			"theme-mix-elevated": "100%",
			"theme-mix-bubble": "100%",
			// Quiet text is see-through text by default, which a low-contrast theme can't afford.
			"ui-text-primary": text,
			"ui-text-secondary": muted(0.16),
			"ui-text-tertiary": muted(0.28),
			"ui-text-quaternary": muted(0.36),
			"portal-text-secondary": muted(0.16),
			"portal-text-tertiary": muted(0.28),
			"portal-text-quaternary": muted(0.36),
			"ui-red": ink(colors.red),
			"ui-orange": ink(mix(colors.red, colors.yellow, 0.5)),
			"ui-yellow": ink(colors.yellow),
			"ui-green": ink(colors.green),
			"ui-cyan": ink(colors.cyan),
			"ui-blue": ink(colors.blue),
			"ui-purple": ink(colors.magenta),
			"ui-success": ink(colors.green),
			"ui-status-warning": ink(colors.yellow),
			"portal-status-online": ink(colors.green),
			"portal-status-pending": ink(colors.yellow),
			"portal-status-attention": ink(colors.yellow),
			"portal-status-error-ink": ink(colors.red),
			"portal-raw-danger": red,
			"portal-text-danger": red,
			"portal-text-on-danger": onFill,
			"ui-diff-add-border": ink(colors.green),
			"ui-diff-add-background": added,
			"ui-diff-add-foreground": readable(colors.green, added, TEXT),
			"ui-diff-remove-border": ink(colors.red),
			"ui-diff-remove-background": removed,
			"ui-diff-remove-foreground": readable(colors.red, removed, TEXT),
			"ui-inline-code-background": fill,
			"ui-inline-code-foreground": text,
			"ui-selection-background": alpha(accent, 0.3),
		},
	};
}

/**
 * Hermes colors code with GitHub's themes and has no setting for it, so each of their colors is found on the page and
 * replaced. By role: its color in github-light-default, github-dark-dimmed (chat) and github-dark-default (files), as
 * `@pierre/highlights` ships them.
 */
const GITHUB = {
	text: ["#1f2328", "#d1d7e0", "#e6edf3"],
	comment: ["#59636e", "#9198a1", "#8b949e"],
	keyword: ["#cf222e", "#f47067", "#ff7b72"],
	function: ["#8250df", "#dcbdfb", "#d2a8ff"],
	string: ["#0a3069", "#96d0ff", "#a5d6ff"],
	constant: ["#0550ae", "#6cb6ff", "#79c0ff"],
	type: ["#953800", "#f69d50", "#ffa657"],
	tag: ["#116329", "#8ddb8c", "#7ee787"],
	invalid: ["#82071e", "#ff938a", "#ffa198"],
} as const;

type CodeRole = keyof typeof GITHUB;

const ROLES = Object.keys(GITHUB) as CodeRole[];

/** The rules that point GitHub's colors at `--lumis-code-*`: the same for every theme. */
const CODE_RULES = ROLES.map((role) => {
	// A highlighted block writes `light-dark(#light, #dark)`, a diff's line `color: rgb(…)`.
	const selectors = GITHUB[role].flatMap((hex) => [
		`[style*="light-dark(${hex}" i]`,
		`[style*="color: rgb(${rgbOf(hex).join(", ")})"]`,
		`[style*="light-dark(rgb(${rgbOf(hex).join(", ")})"]`,
	]);
	return `:root :is(${selectors.join(",")}){color:var(--lumis-code-${role})!important}`;
}).join("\n");

/**
 * The style sheet of a theme shown while Hermes is light, dark or (the same theme in both) either. Hermes adds it only
 * while its theme shows.
 */
function sheetOf(parts: readonly (readonly [selector: string, paint: Paint])[]): string {
	return [
		...parts.map(([selector, { code, variables }]) => {
			const own = Object.entries(variables).map(([name, value]) => `--${name}:${value}!important`);
			const codes = ROLES.map((role) => `--lumis-code-${role}:${code[role]}`);
			return `${selector}{${[...own, ...codes].join(";")}}`;
		}),
		// Primary buttons wear Hermes' blue in any theme: the theme's accent instead, unless a person picked one.
		`:root:root:root:not([data-portal-accent]){${[
			"--portal-raw-accent:var(--theme-primary)",
			"--portal-raw-accent-on:var(--dt-primary-foreground)",
			"--portal-raw-accent-ink-light:var(--theme-primary)",
			"--portal-raw-accent-ink-dark:var(--theme-primary)",
		].join(";")}}`,
		":root:root .shiki{filter:none}",
		CODE_RULES,
	].join("\n");
}

export type HermesTheme = {
	readonly name: string;
	readonly label: string;
	readonly description: string;
	readonly colors: Paint["colors"];
	readonly darkColors: Paint["colors"];
	readonly terminal: Paint["terminal"];
	readonly darkTerminal: Paint["terminal"];
	readonly customCSS: string;
};

/** The name Hermes knows a theme by: what `/skin` takes. */
export const nameOf = (theme: LumisTheme) => `lumis-${theme.id.replaceAll("_", "-")}`;

const BY_NAME = new Map(THEMES.map((theme) => [nameOf(theme), theme]));

export const themeNamed = (name: string): LumisTheme | undefined => BY_NAME.get(name);

/** `theme` as a Hermes theme, the same in light and in dark. */
export function singleTheme(theme: LumisTheme): HermesTheme {
	const paint = paintOf(theme);
	return {
		name: nameOf(theme),
		label: theme.label,
		description: `Lumis ${theme.appearance} theme`,
		colors: paint.colors,
		darkColors: paint.colors,
		terminal: paint.terminal,
		darkTerminal: paint.terminal,
		customCSS: sheetOf([[":root:root:root", paint]]),
	};
}

/** Two themes as one Hermes theme named `name`: `light` while Hermes is light, `dark` while it is dark. */
export function pairTheme(name: string, light: LumisTheme, dark: LumisTheme): HermesTheme {
	const [day, night] = [paintOf(light), paintOf(dark)];
	return {
		name,
		label: `${light.label} / ${dark.label}`,
		description: "Lumis themes for light and dark",
		colors: day.colors,
		darkColors: night.colors,
		terminal: day.terminal,
		darkTerminal: night.terminal,
		customCSS: sheetOf([
			[":root:root:not(.dark)", day],
			[":root:root.dark", night],
		]),
	};
}
