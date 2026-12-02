import Ajv from "ajv";
import { Rarity } from "../../item/item.types";
import { Tag } from "../../item/tag.types";
import {
	type Pool,
	type ThemeAppearance,
	themeAppearanceSchema,
} from "./themeAppearance.schema";

// Unknown fields fail validation instead of being dropped, so a typo in a
// theme shows up as an error rather than as a theme that silently does less
const ajv = new Ajv({ useDefaults: true });

/** Rarities a theme may name: every one but artifacts, which keep their preset look */
export const THEMEABLE_RARITIES: readonly Rarity[] = Object.values(
	Rarity,
).filter((rarity: Rarity): boolean => rarity !== Rarity.Artifact);

export interface ThemeApplication {
	/** Relative chance among the themes that pass the checks. 0 disables the theme */
	weight: number;
	/** Rarities this theme may roll on. Empty allows every rarity; never artifacts */
	rarities: Rarity[];
	/** Theme only rolls on items carrying at least one of these tags. Ignored if empty */
	whitelistedBy: Tag[];
	/** Theme never rolls on items carrying any of these tags */
	blacklistedBy: Tag[];
}

export interface ThemeSchema {
	/** Unique id, SOURCE.FAMILY_STRENGTH: "TME.WITCHFIRE_MODERATE" */
	identifier: string;
	application: ThemeApplication;
	/**
	 * Name patterns the forge picks one from. A null entry keeps the default
	 * name. Leave out to never rename. See NamePlaceholder for the placeholders
	 */
	name?: Pool<string>;
	/**
	 * Descriptions the forge picks one from. A null entry keeps the item's own
	 * description. Leave out to never describe. See documentation/ItemText.md
	 */
	description?: Pool<string>;
	/**
	 * Fields set here replace the item's appearance. Fields left out keep
	 * whatever the item already has (the modifier background, or AUTO)
	 */
	appearance: ThemeAppearance;
}

export const validateTheme = ajv.compile<ThemeSchema>({
	title: "Theme",
	description:
		"A curated card look the forge may roll onto an item. The template decides how often a theme rolls, the theme's application decides which themes are allowed and how likely each one is",
	examples: [
		{
			identifier: "TME.WITCHFIRE_MODERATE",
			application: {
				weight: 1024,
				rarities: ["rare", "veryRare"],
			},
			name: [
				"{rarity} Witchfire {base}",
				"{rarity} {adjective} {base} of the Pyre",
			],
			description: [
				"It hums a low chant in a voice like crackling wood.",
				"Embers smoulder deep inside it and never quite go out.",
			],
			appearance: {
				background: {
					image: ["{backgroundPath}/themes/witchfire/witchfire.jpg"],
				},
				effects: { smoke: ["BLACK", null] },
			},
		},
	],
	type: "object",
	additionalProperties: false,
	required: ["identifier", "application", "appearance"],
	properties: {
		identifier: {
			description:
				"Unique key under which this theme is stored. Use SOURCE.FAMILY_STRENGTH, where the strength is QUIET, MODERATE or LOUD: TME.WITCHFIRE_MODERATE",
			type: "string",
		},
		application: {
			description: "Controls when and how likely this theme rolls",
			type: "object",
			additionalProperties: false,
			required: ["weight"],
			properties: {
				weight: {
					description:
						"Relative chance among the themes that pass the checks. Default weight is 1024, 0 disables the theme",
					type: "number",
					minimum: 0,
				},
				rarities: {
					description:
						"Rarities this theme may roll on. Ignored if empty. Artifacts are never themed, so they cannot be named",
					type: "array",
					items: { type: "string", enum: [...THEMEABLE_RARITIES] },
					default: [],
				},
				whitelistedBy: {
					description:
						"Theme only rolls on items that carry at least one of these tags. Themes roll after modifiers, so tags a modifier applies count too. Ignored if empty",
					type: "array",
					items: { type: "string", enum: Object.values(Tag) },
					default: [],
				},
				blacklistedBy: {
					description:
						"Theme never rolls on items that carry any of these tags",
					type: "array",
					items: { type: "string", enum: Object.values(Tag) },
					default: [],
				},
			},
		},
		name: {
			description:
				"Name patterns, one is picked at random; null keeps the default name. Placeholders: {rarity}, {adjective}, {base}",
			type: "array",
			minItems: 1,
			items: { type: ["string", "null"] },
		},
		description: {
			description:
				"Descriptions of the item's properties, one is picked at random; null keeps the item's own description. Describe how it looks, feels or behaves, never anything quantifiable or anything that fits only one item",
			type: "array",
			minItems: 1,
			items: { type: ["string", "null"] },
		},
		appearance: themeAppearanceSchema,
	},
});
