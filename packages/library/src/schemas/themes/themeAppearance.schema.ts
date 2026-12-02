import {
	EDGE_BLURS,
	type EdgeBlur,
	type ItemAppearance,
} from "@tme/shared/src/types/itemAppearance";
import {
	type AppearanceField,
	BACKGROUND_FIELDS,
	CORNERS_FIELD,
	EFFECT_FIELDS,
	HEADER_FIELDS,
	ICON_FIELDS,
	sectionSchema,
} from "../appearance/appearanceFields";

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

/** A field as a pool: a list of its values, one picked at random */
const pool = (field: AppearanceField): object => {
	return {
		description: `${field.description}. One entry is picked at random, null leaves the field as it is`,
		type: "array",
		minItems: 1,
		items: { anyOf: [field.value, { type: "null" }] },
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
export const themeAppearanceSchema = {
	description:
		"Card appearance the theme applies. Mirrors the item appearance without colours, which stay with the rarity, and every value is a pool",
	type: "object",
	additionalProperties: false,
	properties: {
		background: sectionSchema("Background art", BACKGROUND_FIELDS, pool, {
			edge: edgePool(),
		}),
		header: sectionSchema("Header art", HEADER_FIELDS, pool),
		icon: sectionSchema("Art on the item's icon", ICON_FIELDS, pool),
		corners: pool(CORNERS_FIELD),
		effects: sectionSchema("Card effects", EFFECT_FIELDS, pool),
	},
};
