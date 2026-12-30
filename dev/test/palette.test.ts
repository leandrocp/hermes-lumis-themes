// Every theme makes colors that read, and Hermes takes each for the light or dark theme it is.
import assert from "node:assert/strict";
import { it } from "node:test";
import { contrast, rgbOf } from "../src/colors.ts";
import { nameOf, paintOf, pairTheme, singleTheme, THEMES, themeNamed, themeOf } from "../src/palette.ts";

it("has the themes, each id and name once", () => {
	assert.ok(THEMES.length > 200, `${THEMES.length} themes`);
	assert.equal(new Set(THEMES.map((theme) => theme.id)).size, THEMES.length);
	assert.equal(new Set(THEMES.map(nameOf)).size, THEMES.length);
	assert.equal(themeNamed("lumis-github-dark")?.id, "github_dark");
});

it("keeps every theme's text readable", () => {
	const poor: string[] = [];
	for (const theme of THEMES) {
		const { colors: c, code, variables: v } = paintOf(theme);
		const check = (what: string, text = "", surface = "", least = 4.5) => {
			const ratio = contrast(text, surface);
			if (!(ratio >= least)) poor.push(`${theme.id}: ${what} ${ratio.toFixed(2)}`);
		};
		for (const surface of ["background", "sidebarBackground", "card", "popover", "secondary"]) {
			for (const name of ["primary", "secondary", "tertiary", "quaternary"])
				check(`${name} text on ${surface}`, v[`ui-text-${name}`], c[surface]);
			check(`accent on ${surface}`, c.primary, c[surface]);
		}
		check("text on the user's bubble", c.foreground, c.userBubble);
		check("text on a soft accent", c.accentForeground, c.accent);
		check("text on a primary button", c.primaryForeground, c.primary);
		check("text on a destructive button", c.destructiveForeground, c.destructive);
		for (const [role, color] of Object.entries(code))
			for (const surface of [c.background, c.card, v["ui-diff-add-background"], v["ui-diff-remove-background"]])
				check(`${role} code on ${surface}`, color, surface, 3);
		for (const side of ["add", "remove"])
			check(`${side} sign`, v[`ui-diff-${side}-foreground`], v[`ui-diff-${side}-background`]);
	}
	assert.deepEqual(poor, []);
});

it("tells added lines from removed ones", () => {
	const alike = THEMES.filter((theme) => {
		const { variables } = paintOf(theme);
		const [added, removed] = ["add", "remove"].map((side) => rgbOf(variables[`ui-diff-${side}-background`] ?? ""));
		return Math.hypot(...(added ?? []).map((channel, at) => channel - (removed?.[at] ?? 0))) < 12;
	});
	assert.deepEqual(alike, []);
});

it("gives Hermes only colors it can parse", () => {
	for (const theme of THEMES) {
		const { colors, terminal, code } = paintOf(theme);
		for (const [name, color] of Object.entries({ ...colors, ...terminal, ...code }))
			assert.match(color, /^#[0-9a-f]{6}([0-9a-f]{2})?$/, `${theme.id} ${name}`);
	}
});

it("has backgrounds Hermes takes for the theme's own side", () => {
	// Hermes calls a palette light or dark by this measure of its background, whatever the mode.
	const wrong = THEMES.filter((theme) => {
		const [r, g, b] = rgbOf(theme.colors.background).map((channel) => channel / 255) as [number, number, number];
		return (0.2126 * r + 0.7152 * g + 0.0722 * b > 0.5 ? "light" : "dark") !== theme.appearance;
	});
	assert.deepEqual(
		wrong.map((theme) => theme.id),
		[],
	);
});

it("shows a pair's light theme in light and its dark one in dark", () => {
	const [light, dark] = [themeOf("github_light"), themeOf("dracula")];
	assert.ok(light && dark);
	const pair = pairTheme("lumis-pair-default", light, dark);
	assert.equal(pair.colors.background, "#ffffff");
	assert.equal(pair.darkColors.background, "#282a36");
	assert.match(pair.customCSS, /^:root:root:not\(\.dark\)\{.*\n:root:root\.dark\{/);
	const single = singleTheme(dark);
	assert.equal(single.colors, single.darkColors);
});
