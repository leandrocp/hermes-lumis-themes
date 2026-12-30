// What is picked: a theme for light and one for dark, per Hermes agent, as Hermes keeps its own themes.

import { type Appearance, type LumisTheme, themeNamed, themeOf } from "./palette.ts";

/** Theme ids. */
export type Pair = { readonly light: string; readonly dark: string };

/** The pairs picked, by agent. */
export type Pairs = Readonly<Record<string, Pair>>;

const PREFIX = "lumis-pair-";

/** The name Hermes knows an agent's pair by. */
export const pairName = (agent: string) => `${PREFIX}${agent}`;

/** What each side shows until it is picked. */
const DEFAULTS: Pair = { light: "github_light", dark: "github_dark" };

const fits = (id: unknown, appearance: Appearance): id is string =>
	typeof id === "string" && themeOf(id)?.appearance === appearance;

/** The stored `value` without what this version can't show: a theme Lumis dropped falls back to the default. */
export function readPairs(value: unknown): Pairs {
	if (typeof value !== "object" || value === null) return {};
	return Object.fromEntries(
		Object.entries(value as Record<string, Partial<Pair> | null>).map(([agent, pair]) => [
			agent,
			{
				light: fits(pair?.light, "light") ? pair.light : DEFAULTS.light,
				dark: fits(pair?.dark, "dark") ? pair.dark : DEFAULTS.dark,
			},
		]),
	);
}

/** The themes the Hermes theme `name` shows; empty when it isn't one of these. */
export function shownPicks(name: string, pairs: Pairs): Partial<Pair> {
	// An accent picked in Hermes makes a copy of the theme, named after it.
	const base = name.replace(/-accent-[0-9a-f]{6}$/, "");
	if (base.startsWith(PREFIX)) return pairs[base.slice(PREFIX.length)] ?? {};
	const single = themeNamed(base);
	return single ? { [single.appearance]: single.id } : {};
}

/** The other half of a family that has both: GitHub Dark for GitHub Light. */
function counterpart(theme: LumisTheme): string | undefined {
	const [from, to] = theme.appearance === "light" ? ["light", "dark"] : ["dark", "light"];
	const id = theme.id.replace(from, to);
	return fits(id, to as Appearance) ? id : undefined;
}

/** `agent`'s pair once `theme` is picked while the Hermes theme `name` shows: the other side stays as it is. */
export function pairWith(theme: LumisTheme, agent: string, name: string, pairs: Pairs): Pair {
	const other = theme.appearance === "light" ? "dark" : "light";
	const kept = shownPicks(name, pairs)[other] ?? pairs[agent]?.[other] ?? counterpart(theme) ?? DEFAULTS[other];
	return theme.appearance === "light" ? { light: theme.id, dark: kept } : { light: kept, dark: theme.id };
}
