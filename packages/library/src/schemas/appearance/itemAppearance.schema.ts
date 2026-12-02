import type { ItemAppearance } from "@tme/shared/src/types/itemAppearance";
import Ajv from "ajv";
import {
	type AppearanceField,
	BACKGROUND_FIELDS,
	COLOR_FIELDS,
	CORNERS_FIELD,
	EDGE_FIELDS,
	EFFECT_FIELDS,
	HEADER_FIELDS,
	ICON_FIELDS,
	sectionSchema,
} from "./appearanceFields";

// Unknown fields fail validation instead of being dropped, so a typo in an
// appearance shows up as an error rather than as a look silently ignored
const ajv = new Ajv();

const value = (field: AppearanceField): object => {
	return { description: field.description, ...field.value };
};

/**
 * Mirrors ItemAppearance: the card look stored on an item, one value per
 * field. See itemAppearance.ts for what every value does.
 */
export const itemAppearanceSchema = {
	description:
		"Card appearance, exactly as it is stored on the item. Fields left out keep their default, mostly AUTO",
	type: "object",
	additionalProperties: false,
	properties: {
		colors: sectionSchema("Card colours", COLOR_FIELDS, value),
		background: sectionSchema(
			"Background art",
			{ ...BACKGROUND_FIELDS, ...EDGE_FIELDS },
			value,
		),
		header: sectionSchema("Header art", HEADER_FIELDS, value),
		icon: sectionSchema("Art on the item's icon", ICON_FIELDS, value),
		corners: value(CORNERS_FIELD),
		effects: sectionSchema("Card effects", EFFECT_FIELDS, value),
	},
};

export const validateItemAppearance =
	ajv.compile<ItemAppearance>(itemAppearanceSchema);
