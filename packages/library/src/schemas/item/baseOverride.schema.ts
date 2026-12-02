import type { DeepPartial } from "@tme/shared/src/helpers/deepPartial.types";
import type { Item5e } from "@tme/shared/src/types/item5e";
import Ajv from "ajv";
import { FoundryType } from "../../item/equipment/equipment.details";
import { Tag } from "../../item/tag.types";
import type { ActivitySchema } from "../parts/activity.schema";

// Unknown fields fail validation instead of being dropped, so a typo in an
// override shows up as an error rather than as a setting silently ignored
const ajv = new Ajv({ strict: false });

/**
 * Fields laid over a base equipment's details while forging. Everything left
 * out keeps the preset's value, so an item can reprice its base, change its
 * image or its damage without restating its activities. The forge bakes the
 * result into the Foundry document; the override itself is never saved.
 */
export interface BaseOverride {
	/** Gold the base adds to the item's price */
	value?: number;
	/** Image path inside the module's icons folder, used as the Foundry item image */
	icon?: string;
	/** Replaces the preset's tags */
	tags?: Tag[];
	/**
	 * Merged into the preset's Foundry data: objects merge field by field,
	 * arrays (such as system.properties or activities) are replaced whole
	 */
	foundry?: {
		type?: FoundryType;
		system?: DeepPartial<Item5e["system"]>;
		activities?: ActivitySchema[];
	};
}

export const baseOverrideSchema = {
	description:
		"Fields laid over the base equipment's details. Anything left out keeps the preset's value, such as its damage dice and attack activities",
	examples: [
		{
			value: 500,
			foundry: { system: { damage: { base: { number: 3 } } } },
		},
	],
	type: "object",
	additionalProperties: false,
	properties: {
		value: {
			description: "Gold the base adds to the item's price",
			type: "number",
			minimum: 0,
		},
		icon: {
			description:
				"Image path inside the module's icons folder, used as the Foundry item image. The card's header art looks for a *.cutout.png next to it",
			type: "string",
		},
		tags: {
			description:
				"Replaces the preset's tags, which decide the modifiers that may roll on the item",
			type: "array",
			items: { type: "string", enum: Object.values(Tag) },
		},
		foundry: {
			description:
				"Merged into the preset's Foundry data: objects merge field by field, arrays are replaced whole",
			type: "object",
			additionalProperties: false,
			properties: {
				type: {
					description: "Foundry item type",
					type: "string",
					enum: Object.values(FoundryType),
				},
				system: {
					description:
						"dnd5e system data, such as damage, properties, range or armor",
					type: "object",
				},
				activities: {
					description:
						"Replaces the preset's activities. Each entry follows activity.schema.ts",
					type: "array",
				},
			},
		},
	},
};

export const validateBaseOverride =
	ajv.compile<BaseOverride>(baseOverrideSchema);
