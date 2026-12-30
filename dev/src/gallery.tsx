// The gallery: every theme drawn in its own colors, on the plugin's page in Hermes' settings.

import { Button, SearchField, useTheme, useValue } from "@hermes/plugin-sdk";
import { useState } from "react";
import { type Appearance, type LumisTheme, THEMES } from "./palette.ts";
import { pairName, pairWith, shownPicks } from "./picks.ts";
import type { Store } from "./plugin.tsx";

/** Hermes builds its own utility classes only, so the gallery brings its few rules. */
const STYLES = `
.lumis-gallery { display: flex; flex-direction: column; gap: 1rem; color: var(--ui-text-primary); font-size: 0.8125rem; }
.lumis-gallery p, .lumis-gallery h3 { margin: 0; color: var(--ui-text-tertiary); }
.lumis-gallery h3 { margin-block-end: 0.5rem; font-size: 0.8125rem; font-weight: 500; }
.lumis-top { display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
.lumis-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(9.5rem, 1fr)); gap: 0.5rem; }
.lumis-card {
	display: flex; flex-direction: column; justify-content: space-between; gap: 0.5rem;
	min-inline-size: 0; min-block-size: 4rem; padding: 0.625rem;
	border: 1px solid var(--ui-stroke-secondary); border-radius: 0.375rem;
	font: inherit; text-align: start; cursor: pointer;
}
.lumis-card:hover { border-color: var(--ui-stroke-primary); }
.lumis-card[aria-pressed="true"] { border-color: var(--ui-accent); box-shadow: 0 0 0 1px var(--ui-accent); }
.lumis-card:focus-visible { outline: 2px solid var(--ui-accent); outline-offset: 2px; }
.lumis-name { display: flex; justify-content: space-between; gap: 0.25rem; }
.lumis-name > :first-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lumis-dots { display: flex; gap: 0.3rem; }
.lumis-dots > span { inline-size: 0.625rem; block-size: 0.625rem; border-radius: 50%; }
`;

const TITLES = { light: "Light", dark: "Dark" } as const;

/** Whether every word of `query` is in the theme's name. */
function matches(theme: LumisTheme, query: string): boolean {
	const plain = (text: string) => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
	const name = plain(`${theme.label} ${theme.id}`);
	return plain(query)
		.split(/\s+/)
		.every((word) => name.includes(word));
}

export function Gallery({ store }: { readonly store: Store }) {
	const { themeName, defaultThemeName, resolvedMode, setTheme, setMode } = useTheme();
	const agent = useValue(store.agent);
	const [query, setQuery] = useState("");
	// The groups keep their places while the gallery is open: a pick that changes the mode moves no card.
	const [order] = useState<readonly Appearance[]>(() =>
		resolvedMode === "dark" ? ["dark", "light"] : ["light", "dark"],
	);
	const shown = shownPicks(themeName, store.pairs());

	const pick = (theme: LumisTheme) => {
		store.save(agent, pairWith(theme, agent, themeName, store.pairs()));
		setTheme(pairName(agent));
		// "System" stays while the device already shows the theme's side.
		if (theme.appearance !== resolvedMode) setMode(theme.appearance);
	};

	const groups = order.map((appearance) => ({
		appearance,
		found: THEMES.filter((theme) => theme.appearance === appearance && matches(theme, query)),
	}));

	return (
		<div className="lumis-gallery">
			<style>{STYLES}</style>
			<div className="lumis-top">
				<p>One theme for light and one for dark. Picking a theme also switches Hermes to its side.</p>
				<Button
					disabled={themeName === defaultThemeName}
					onClick={() => setTheme(defaultThemeName)}
					size="sm"
					variant="outline"
				>
					Hermes default
				</Button>
			</div>
			<SearchField onChange={setQuery} placeholder="Search themes" value={query} />
			{groups.every(({ found }) => found.length === 0) && <p>No theme matches</p>}
			{groups.map(
				({ appearance, found }) =>
					found.length > 0 && (
						<section aria-label={TITLES[appearance]} key={appearance}>
							<h3>{TITLES[appearance]}</h3>
							<div className="lumis-grid">
								{found.map((theme) => (
									<Card
										key={theme.id}
										onPick={() => pick(theme)}
										picked={shown[appearance] === theme.id}
										theme={theme}
									/>
								))}
							</div>
						</section>
					),
			)}
		</div>
	);
}

/** The colors a card shows as dots, in their order. */
const DOTS = ["keyword", "function", "string", "number", "type"] as const;

function Card(props: { readonly theme: LumisTheme; readonly picked: boolean; readonly onPick: () => void }) {
	const { colors, id, label } = props.theme;
	return (
		<button
			aria-pressed={props.picked}
			className="lumis-card"
			data-lumis-theme={id}
			onClick={props.onPick}
			style={{ backgroundColor: colors.background, color: colors.foreground }}
			title={label}
			type="button"
		>
			<span className="lumis-name">
				<span>{label}</span>
				{props.picked && <span aria-hidden="true">✓</span>}
			</span>
			<span aria-hidden="true" className="lumis-dots">
				{DOTS.map((dot) => (
					<span key={dot} style={{ backgroundColor: colors[dot] }} />
				))}
			</span>
		</button>
	);
}
