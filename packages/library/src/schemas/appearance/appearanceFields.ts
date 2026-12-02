import {
	BACKGROUND_BLURS,
	BORDER_STYLES,
	CORNER_STYLES,
	CRACK_STYLES,
	EDGE_BLURS,
	EMBER_STYLES,
	GLEAM_STYLES,
	HAZE_STYLES,
	HEADER_DECOS,
	INTENSITIES,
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
 * One appearance field: what it does and the JSON schema of a single value.
 * The item schema uses the value as it is, the theme schema wraps it in a pool.
 */
export interface AppearanceField {
	description: string;
	value: object;
}

/** A section of appearance fields, such as effects */
export type AppearanceSection = Record<string, AppearanceField>;

const field = (description: string, value: object): AppearanceField => {
	return { description, value };
};

const oneOf = (values: readonly string[]): object => {
	return { type: "string", enum: [...values] };
};

const text = (): object => {
	return { type: "string" };
};

const color = (): object => {
	return {
		anyOf: [
			{ type: "string" },
			{
				description:
					"Colours the card loops through, blending from each into the next",
				type: "array",
				minItems: 2,
				items: { type: "string" },
			},
		],
	};
};

const sprites = (): object => {
	return {
		anyOf: [
			{ type: "string", enum: ["AUTO", "NONE"] },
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
	};
};

const edge = (): object => {
	return {
		type: "object",
		additionalProperties: false,
		properties: {
			image: {
				description:
					'Edge image path, "AUTO" or "NONE". Supports {backgroundPath} for module images',
				type: "string",
			},
			blur: {
				description: "How the edge image is softened",
				enum: ["AUTO", ...EDGE_BLURS],
			},
		},
	};
};

/** Every colour field; see ItemAppearance for what each one does */
export const COLOR_FIELDS: AppearanceSection = {
	accent: field(
		'Accent for the rarity label, pips, seal and glows: "AUTO", a CSS colour or a list of colours to cycle through',
		color(),
	),
	metal: field(
		'Metal of the frame, corners, rules and footer: "AUTO", a CSS colour or a list of colours to cycle through',
		color(),
	),
};

/** Every background field except the edges; see ItemAppearance */
export const BACKGROUND_FIELDS: AppearanceSection = {
	image: field(
		'Image path or "NONE". Supports {backgroundPath} for module images',
		text(),
	),
	blur: field("Background treatment", oneOf(["AUTO", ...BACKGROUND_BLURS])),
};

/** The background's top and bottom edges; see ItemAppearance */
export const EDGE_FIELDS: AppearanceSection = {
	top: field("Art along the top edge of the card", edge()),
	bottom: field("Art along the bottom edge of the card", edge()),
};

/** Every header field; see ItemAppearance */
export const HEADER_FIELDS: AppearanceSection = {
	image: field('Image path, "AUTO" or "NONE"', text()),
	deco: field(
		"Cloud design under the header art",
		oneOf(["AUTO", ...HEADER_DECOS]),
	),
	haze: field(
		"Haze rippling through the header art",
		oneOf(["AUTO", "NONE", ...HAZE_STYLES]),
	),
	runes: field(
		"Ring turning behind the header art",
		oneOf(["AUTO", "NONE", ...RUNE_STYLES]),
	),
	pips: field(
		"Arrangement of an artifact's rarity diamonds under its name; other rarities keep a row",
		oneOf(["AUTO", ...PIP_LAYOUTS]),
	),
};

/** Every icon field; see ItemAppearance */
export const ICON_FIELDS: AppearanceSection = {
	frame: field(
		'Square frame image laid over the item icon, "AUTO" or "NONE". Supports {backgroundPath} for module images',
		text(),
	),
};

/** The corner ornaments, a field of its own outside every section */
export const CORNERS_FIELD: AppearanceField = field(
	"Corner ornaments",
	oneOf(["AUTO", ...CORNER_STYLES]),
);

/** Every effect field; see ItemAppearance */
export const EFFECT_FIELDS: AppearanceSection = {
	tilt: field("Hover tilt", oneOf(["AUTO", "NONE", ...INTENSITIES])),
	sparkles: field("Sparkle density", oneOf(["AUTO", "NONE", ...INTENSITIES])),
	sparkleStyle: field("Sparkle colour", oneOf(["AUTO", ...SPARKLE_STYLES])),
	gleam: field("Light under the pointer", oneOf(["AUTO", ...GLEAM_STYLES])),
	smoke: field(
		"Smoke behind the text",
		oneOf(["AUTO", "NONE", ...SMOKE_STYLES]),
	),
	embers: field("Rising embers", oneOf(["AUTO", "NONE", ...EMBER_STYLES])),
	sprites: field("Painted sprites moving over the card", sprites()),
	reveal: field("Reveal animation", oneOf(["AUTO", ...REVEAL_STYLES])),
	border: field(
		"Glow round the border",
		oneOf(["AUTO", "NONE", ...BORDER_STYLES]),
	),
	cracks: field(
		"Glowing cracks in the frame",
		oneOf(["AUTO", "NONE", ...CRACK_STYLES]),
	),
};

/**
 * An object schema of one section, every field built by the given function.
 * Extra properties are added as they are, for fields only one schema has.
 */
export const sectionSchema = (
	description: string,
	fields: AppearanceSection,
	build: (field: AppearanceField) => object,
	extra: Record<string, object> = {},
): object => {
	const properties: Record<string, object> = { ...extra };
	for (const [key, entry] of Object.entries(fields)) {
		properties[key] = build(entry);
	}
	return {
		description,
		type: "object",
		additionalProperties: false,
		properties,
	};
};
