import {
	BACKGROUND_BLURS,
	BORDER_STYLES,
	CORNER_STYLES,
	CRACK_STYLES,
	EDGE_BLURS,
	type EdgeBlur,
	EMBER_STYLES,
	GLEAM_STYLES,
	HAZE_STYLES,
	HEADER_DECOS,
	INTENSITIES,
	type ItemAppearance,
	PIP_LAYOUTS,
	REVEAL_STYLES,
	RUNE_STYLES,
	SMOKE_STYLES,
	SPARKLE_STYLES,
	SPRITE_FLAPS,
	SPRITE_MOTIONS,
	SPRITE_SIZES,
} from "@tme/shared/src/types/itemAppearance";

/**
 * Values the forge picks one entry from at random. A null entry leaves the
 * field as it is (JSON has no undefined), so ["FIRE", null] means "fire
 * embers half the time, otherwise whatever the item already had".
 */
export type Pool<T> = (T | null)[];

/**
 * The parts of ItemAppearance a theme may change. Colours stay with the
 * rarity on random items, so a card's colour always tells its rarity; only
 * hand-made items (uniques) may set their own.
 */
export type ThemeableAppearance = Omit<ItemAppearance, "colors">;

/**
 * An appearance section where every value field is a pool. The forge picks
 * one value per field when it applies the theme, so a theme sets the look
 * without making every item identical. A field left out is never touched.
 *
 * A field that can hold a string ("AUTO", a style, an image) is a value, so
 * its pool may also hold whole objects that field accepts, such as sprites.
 * A field that only holds an object is a section of further pools.
 */
export type Pools<T> = {
	[K in keyof T]?: [Extract<NonNullable<T[K]>, string>] extends [never]
		? Pools<NonNullable<T[K]>>
		: Pool<NonNullable<T[K]>>;
};

/** Every side a theme edge can sit on, for validating pack data */
export const EDGE_SIDES = ["TOP", "BOTTOM"] as const;

/** The card edge a theme edge sits on */
export type EdgeSide = (typeof EDGE_SIDES)[number];

/**
 * One edge image a theme puts on the card. The theme turns the other edge
 * off, so a themed card never shows art along both edges at once
 */
export interface ThemeEdge {
	side: EdgeSide;
	/** Edge image path. Supports {backgroundPath} for module images */
	image: string;
	/** AUTO softens the image LIGHT. Defaults to AUTO */
	blur?: "AUTO" | EdgeBlur;
}

type ThemeableBackground = Omit<
	NonNullable<ThemeableAppearance["background"]>,
	"top" | "bottom"
>;

/**
 * ThemeableAppearance as pools. The background's top and bottom edges are
 * replaced by a single edge pool: a theme shows at most one of them, since
 * art along both edges clutters the card.
 */
export type ThemeAppearance = Pools<Omit<ThemeableAppearance, "background">> & {
	background?: Pools<ThemeableBackground> & {
		/**
		 * One entry is picked: an edge shows on its side and turns the other
		 * side off, null turns both off. Leave the pool out to keep the
		 * item's own edges
		 */
		edge?: Pool<ThemeEdge>;
	};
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

const spritesPool = (): object => {
	return {
		description:
			"Painted sprites moving over the card. One entry is picked at random, null leaves the field as it is",
		type: "array",
		minItems: 1,
		items: {
			anyOf: [
				{ enum: ["AUTO", "NONE", null] },
				{
					type: "object",
					additionalProperties: false,
					required: ["motion", "images"],
					properties: {
						motion: {
							description: "How the sprites move",
							enum: [...SPRITE_MOTIONS],
						},
						images: {
							description:
								"Sprite images, one picked per sprite: one subject on a transparent background, painted facing up. Supports {backgroundPath} for module images",
							type: "array",
							minItems: 1,
							items: { type: "string" },
						},
						size: {
							description: "Size range every sprite rolls its size in",
							enum: [...SPRITE_SIZES],
						},
						amount: {
							description: "How many sprites there are",
							enum: [...INTENSITIES],
						},
						flap: {
							description:
								"How the sprites squash as they move: WINGS beats like wings, COIN turns over like a coin",
							enum: ["NONE", ...SPRITE_FLAPS],
						},
					},
				},
			],
		},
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

const edgePool = (): object => {
	return {
		description:
			"Art along one edge of the card. One entry is picked: an edge shows on its side and turns the other side off, null turns both edges off. A theme never shows both edges at once; leave the pool out to keep the item's own edges",
		type: "array",
		minItems: 1,
		items: {
			anyOf: [
				{
					type: "object",
					additionalProperties: false,
					required: ["side", "image"],
					properties: {
						side: { enum: [...EDGE_SIDES] },
						image: {
							description:
								"Edge image path. Supports {backgroundPath} for module images",
							type: "string",
						},
						blur: {
							description: "How the edge image is softened",
							enum: ["AUTO", ...EDGE_BLURS],
						},
					},
				},
				{ type: "null" },
			],
		},
	};
};

/**
 * Mirrors ThemeAppearance; see itemAppearance.ts for what every value does.
 * There is deliberately no colors section: random items keep their rarity colours
 */
export const themeAppearanceSchema = section(
	"Card appearance the theme applies. Mirrors the item appearance without colours, which stay with the rarity, and every value is a pool",
	{
		background: section("Background art", {
			image: pool(
				'Image path or "NONE". Supports {backgroundPath} for module images',
			),
			blur: pool("Background treatment", ["AUTO", ...BACKGROUND_BLURS]),
			edge: edgePool(),
		}),
		header: section("Header art", {
			image: pool('Image path, "AUTO" or "NONE"'),
			deco: pool("Cloud design under the header art", [
				"AUTO",
				...HEADER_DECOS,
			]),
			haze: pool("Haze rippling through the header art", [
				"AUTO",
				"NONE",
				...HAZE_STYLES,
			]),
			runes: pool("Ring turning behind the header art", [
				"AUTO",
				"NONE",
				...RUNE_STYLES,
			]),
			pips: pool(
				"Arrangement of an artifact's rarity diamonds under its name; other rarities keep a row",
				["AUTO", ...PIP_LAYOUTS],
			),
		}),
		icon: section("Art on the item's icon", {
			frame: pool(
				'Square frame image laid over the item icon, "AUTO" or "NONE". Supports {backgroundPath} for module images',
			),
		}),
		corners: pool("Corner ornaments", ["AUTO", ...CORNER_STYLES]),
		effects: section("Card effects", {
			tilt: pool("Hover tilt", ["AUTO", "NONE", ...INTENSITIES]),
			sparkles: pool("Sparkle density", ["AUTO", "NONE", ...INTENSITIES]),
			sparkleStyle: pool("Sparkle colour", ["AUTO", ...SPARKLE_STYLES]),
			gleam: pool("Light under the pointer", ["AUTO", ...GLEAM_STYLES]),
			smoke: pool("Smoke behind the text", ["AUTO", "NONE", ...SMOKE_STYLES]),
			embers: pool("Rising embers", ["AUTO", "NONE", ...EMBER_STYLES]),
			sprites: spritesPool(),
			reveal: pool("Reveal animation", ["AUTO", ...REVEAL_STYLES]),
			border: pool("Glow round the border", ["AUTO", "NONE", ...BORDER_STYLES]),
			cracks: pool("Glowing cracks in the frame", [
				"AUTO",
				"NONE",
				...CRACK_STYLES,
			]),
		}),
	},
);
