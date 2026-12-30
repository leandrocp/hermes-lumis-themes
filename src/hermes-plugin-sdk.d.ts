// The parts of Hermes' plugin SDK used here. Hermes gives plugins the module at run time and publishes no types for it.

declare module "@hermes/plugin-sdk" {
	import type { ComponentType, ReactNode } from "react";

	export type DesktopTheme = {
		name: string;
		label: string;
		description: string;
		colors: Record<string, string>;
		darkColors?: Record<string, string>;
		terminal?: Record<string, string>;
		darkTerminal?: Record<string, string>;
		customCSS?: string;
	};

	type Contribution = { id: string; area: string; order?: number; data?: unknown; render?: () => ReactNode };

	export type PluginContext = {
		register(contribution: Contribution): () => void;
		registerMany(contributions: Contribution[]): () => void;
		registerSettingsPage(page: { id: string; title: string; icon?: string; render: () => ReactNode }): () => void;
		addEventListener(target: EventTarget, type: string, listener: (event: Event) => void): () => void;
		storage: { get<T>(key: string, fallback: T): T; set(key: string, value: unknown): void };
	};

	type Atom<T> = { get(): T };

	export const THEMES_AREA: string;
	export const PALETTE_AREA: string;
	export const host: { navigate(path: string): void; state: { profile: Atom<string> } };
	export function pluginSettingsHref(pluginId: string): string;
	export function useValue<T>(atom: Atom<T>): T;
	export function useTheme(): {
		themeName: string;
		defaultThemeName: string;
		resolvedMode: "light" | "dark";
		setTheme(name: string): void;
		setMode(mode: "light" | "dark" | "system"): void;
	};
	export const Button: ComponentType<{
		children?: ReactNode;
		disabled?: boolean;
		onClick?: () => void;
		size?: string;
		variant?: string;
	}>;
	export const SearchField: ComponentType<{
		containerClassName?: string;
		onChange: (value: string) => void;
		placeholder: string;
		value: string;
	}>;
}
