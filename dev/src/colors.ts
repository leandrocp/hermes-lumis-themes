// Color math on `#rrggbb` strings.

type Rgb = readonly [number, number, number];

export const WHITE = "#ffffff";
export const BLACK = "#000000";

export const rgbOf = (hex: string): Rgb => {
	const value = Number.parseInt(hex.slice(1), 16);
	return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
};

const hexOf = (channels: readonly number[]) =>
	`#${channels.map((channel) => Math.round(channel).toString(16).padStart(2, "0")).join("")}`;

/** `share` of `other` mixed into `color`. */
export function mix(color: string, other: string, share: number): string {
	const to = rgbOf(other);
	return hexOf(rgbOf(color).map((channel, at) => channel + ((to[at] ?? 0) - channel) * share));
}

export function luminance(hex: string): number {
	const [r, g, b] = rgbOf(hex).map((channel) => {
		const part = channel / 255;
		return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
	}) as [number, number, number];
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** The WCAG contrast of two colors, 1 to 21. */
export function contrast(a: string, b: string): number {
	const [x, y] = [luminance(a), luminance(b)];
	return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** `color`, moved toward white or black only as far as it takes to read on `surface` at `ratio`. */
export function readable(color: string, surface: string, ratio: number): string {
	const end = contrast(WHITE, surface) >= contrast(BLACK, surface) ? WHITE : BLACK;
	for (let share = 0; share < 1; share += 0.04) {
		const moved = mix(color, end, share);
		if (contrast(moved, surface) >= ratio) return moved;
	}
	return end;
}

/** `color` at its hue's full strength: its strongest channel at 255. */
function vivid(color: string): string {
	const channels = rgbOf(color);
	const most = Math.max(...channels, 1);
	return hexOf(channels.map((channel) => (channel / most) * 255));
}

/** `surface`, lightened until a hue shows on it: a nearly black theme's fills are too dark for one. */
export function tintable(surface: string, least: number): string {
	for (let share = 0; share < 1; share += 0.01) {
		const lighter = mix(surface, WHITE, share);
		if (luminance(lighter) >= least) return lighter;
	}
	return surface;
}

/**
 * `canvas` tinted with `color`, no brighter (on a dark canvas) or darker (on a light one) than `limit`: what reads on
 * `limit` reads on the tint, whatever its hue.
 */
export function tint(canvas: string, color: string, limit: string, strength: number): string {
	const most = luminance(limit);
	if (most >= luminance(canvas)) {
		const strong = mix(canvas, color, 0.45);
		for (let share = 0; share < 1; share += 0.02) {
			const tinted = mix(strong, BLACK, share);
			if (luminance(tinted) <= most) return tinted;
		}
		return canvas;
	}
	// The hue at its strongest, so little of it shows; no more than `strength`, or a light green would outshine a red.
	const bright = vivid(color);
	let tinted = canvas;
	for (let share = 0; share <= strength; share += 0.01) {
		const next = mix(canvas, bright, share);
		if (luminance(next) < most) break;
		tinted = next;
	}
	return tinted;
}

export const alpha = (hex: string, share: number) =>
	`${hex}${Math.round(share * 255)
		.toString(16)
		.padStart(2, "0")}`;
