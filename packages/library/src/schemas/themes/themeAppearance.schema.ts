import {
	BACKGROUND_BLURS,
	CORNER_STYLES,
	EDGE_BLURS,
	EMBER_STYLES,
	GLEAM_STYLES,
	HEADER_DECOS,
	INTENSITIES,
	type ItemAppearance,
	REVEAL_STYLES,
	SMOKE_STYLES,
} from "@tme/shared/src/types/itemAppearance";

/**
 * Values the forge picks one entry from at random. A null entry leaves the
 * field as it is (JSON has no undefined), so ["FIRE", null] means "fire
 * embers half the time, otherwise whatever the item already had".
 */
export type Pool<T> = (T | null)[];

/**
 * ItemAppearance where every leaf is a pool. The forge picks one value per
 * field when it applies the theme, so a theme sets the look without making
 * every item identical. A field left out is never touched.
 */
export type ThemeAppearance<T = ItemAppearance> = {
	[K in keyof T]?: NonNullable<T[K]> extends string
		? Pool<NonNullable<T[K]>>
		: ThemeAppearance<NonNullable<T[K]>>;
};

const pool = (description: string, values?: readonly string[]): object => {
	return {
		description: `${description}. One entry is picked at random, null leaves the field as it is`,
		type: "array",
		minItems: 1,
		items:
			values === undefined
				? { type: ["string", "null"] }
				: { enum: [...values, null] },
	};
};

const section = (
	description: string,
	properties: Record<string, object>,
): object => {
	return {
		description,
		type: "object",
		additionalProperties: false,
		properties,
	};
};

const edge = (description: string): object => {
	return section(description, {
		image: pool(
			'Edge image path, "AUTO" to look next to the background image or "NONE"',
		),
		blur: pool("How the edge image is softened", ["AUTO", ...EDGE_BLURS]),
	});
};

/** Mirrors ItemAppearance; see itemAppearance.ts for what every value does */
export const themeAppearanceSchema = section(
	"Card appearance the theme applies. Mirrors the item appearance, but every value is a pool",
	{
		colors: section("Card colours", {
			accent: pool('CSS colour or "AUTO"'),
			metal: pool('CSS colour or "AUTO"'),
		}),
		background: section("Background art", {
			image: pool(
				'Image path or "NONE". Supports {backgroundPath} for module images',
			),
			blur: pool("Background treatment", ["AUTO", ...BACKGROUND_BLURS]),
			top: edge("Image along the top edge"),
			bottom: edge("Image along the bottom edge"),
		}),
		header: section("Header art", {
			image: pool('Image path, "AUTO" or "NONE"'),
			deco: pool("Cloud design under the header art", [
				"AUTO",
				...HEADER_DECOS,
			]),
		}),
		corners: pool("Corner ornaments", ["AUTO", ...CORNER_STYLES]),
		effects: section("Card effects", {
			tilt: pool("Hover tilt", ["AUTO", "NONE", ...INTENSITIES]),
			sparkles: pool("Sparkle density", ["AUTO", "NONE", ...INTENSITIES]),
			gleam: pool("Light under the pointer", ["AUTO", ...GLEAM_STYLES]),
			smoke: pool("Smoke behind the text", ["AUTO", "NONE", ...SMOKE_STYLES]),
			embers: pool("Rising embers", ["AUTO", "NONE", ...EMBER_STYLES]),
			reveal: pool("Reveal animation", ["AUTO", ...REVEAL_STYLES]),
		}),
	},
);
