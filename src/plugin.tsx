// The plugin: every theme in Hermes' own pickers, the gallery in its settings, and the command that opens it.

import {
	type DesktopTheme,
	host,
	PALETTE_AREA,
	type PluginContext,
	pluginSettingsHref,
	THEMES_AREA,
} from "@hermes/plugin-sdk";
import { Gallery } from "./gallery.tsx";
import { type HermesTheme, pairTheme, singleTheme, THEMES, themeOf } from "./palette.ts";
import { type Pair, type Pairs, pairName, readPairs } from "./picks.ts";

const ID = "lumis-themes";
const PAIRS = "pairs";

export type Store = ReturnType<typeof createStore>;

/** The pairs picked: kept in the plugin's storage, each registered as one Hermes theme. */
function createStore(ctx: PluginContext) {
	const pairs = (): Pairs => readPairs(ctx.storage.get<unknown>(PAIRS, {}));
	const register = () => {
		const themes = Object.entries(pairs()).flatMap(([agent, pair]) => {
			const [light, dark] = [themeOf(pair.light), themeOf(pair.dark)];
			return light && dark ? [contribution(pairTheme(pairName(agent), light, dark), -1)] : [];
		});
		// Registering an id again replaces it, and Hermes repaints.
		if (themes.length > 0) ctx.registerMany(themes);
	};
	register();
	// A pick made in another window of the app.
	ctx.addEventListener(window, "storage", (event) => {
		if ((event as StorageEvent).key?.includes(`${ID}.${PAIRS}`)) register();
	});
	return {
		agent: host.state.profile,
		pairs,
		save(agent: string, pair: Pair) {
			ctx.storage.set(PAIRS, { ...pairs(), [agent]: pair });
			register();
		},
	};
}

function contribution(theme: HermesTheme, order: number) {
	return { id: theme.name, area: THEMES_AREA, order, data: theme satisfies DesktopTheme };
}

export default {
	id: ID,
	name: "Lumis themes",
	register(ctx: PluginContext) {
		const store = createStore(ctx);
		ctx.registerMany(THEMES.map((theme) => contribution(singleTheme(theme), 0)));
		ctx.registerSettingsPage({
			id: "gallery",
			title: "Lumis themes",
			icon: "symbol-color",
			render: () => <Gallery store={store} />,
		});
		ctx.register({
			id: "open",
			area: PALETTE_AREA,
			data: {
				id: `${ID}.open`,
				label: "Color themes…",
				keywords: ["lumis", "theme", "gallery", "appearance", "light", "dark"],
				run: () => host.navigate(pluginSettingsHref(ID)),
			},
		});
	},
};
