// Which themes show, and what a pick changes.
import assert from "node:assert/strict";
import { it } from "node:test";
import { type LumisTheme, themeOf } from "../src/palette.ts";
import { pairWith, readPairs, shownPicks } from "../src/picks.ts";

const theme = (id: string): LumisTheme => {
	const found = themeOf(id);
	assert.ok(found, id);
	return found;
};

const pairs = { work: { light: "github_light", dark: "dracula" } };

it("knows what shows by Hermes' name for it", () => {
	assert.deepEqual(shownPicks("lumis-pair-work", pairs), pairs.work);
	assert.deepEqual(shownPicks("lumis-pair-work-accent-ff0000", pairs), pairs.work);
	assert.deepEqual(shownPicks("lumis-dracula", pairs), { dark: "dracula" });
	assert.deepEqual(shownPicks("nous", pairs), {});
});

it("changes one side and keeps the other", () => {
	const nord = pairWith(theme("nord"), "work", "lumis-pair-work", pairs);
	assert.deepEqual(nord, { light: "github_light", dark: "nord" });
	// Another agent's pair that shows here because this one has none.
	assert.equal(pairWith(theme("nord"), "home", "lumis-pair-work", pairs).light, "github_light");
	// A theme picked in Hermes' own list becomes the side it is for.
	assert.equal(pairWith(theme("adwaita_light"), "home", "lumis-dracula", pairs).dark, "dracula");
});

it("starts the other side from the same family, else from GitHub's", () => {
	assert.deepEqual(pairWith(theme("adwaita_light"), "home", "nous", {}), {
		light: "adwaita_light",
		dark: "adwaita_dark",
	});
	assert.equal(pairWith(theme("dracula"), "home", "nous", {}).light, "github_light");
});

it("reads storage it can't trust", () => {
	assert.deepEqual(readPairs(null), {});
	assert.deepEqual(readPairs({ work: { light: "gone", dark: "github_light" }, home: null }), {
		work: { light: "github_light", dark: "github_dark" },
		home: { light: "github_light", dark: "github_dark" },
	});
});
