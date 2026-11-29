import {
	DEFAULT_NAME_PATTERN,
	formatItemName,
} from "@tme/library/src/forge/itemName";
import { AbstractItem } from "@tme/library/src/item/AbstractItem";
import { equipmentDetails } from "@tme/library/src/item/equipment/equipment.details";
import type { Equipment } from "@tme/library/src/item/equipment/equipment.types";
import type { Rarity } from "@tme/library/src/item/item.types";
import { RARITY_LABEL } from "@tme/library/src/item/rarity";
import { generateBackgroundUrl } from "@tme/library/src/misc/generateBackgroundUrl";
import {
	type ThemeSchema,
	validateTheme,
} from "@tme/library/src/schemas/themes/theme.schema";
import { Theme } from "@tme/library/src/themes/Theme";
import themesPack from "../../../../../apps/core/public/packs/tme.themes.json";
import { linearFortitudeFixture } from "../modifiers/linear/linearFortitude";
import { tieredFuryFixture } from "../modifiers/tiered/tieredFury";
import { tieredStealthFixture } from "../modifiers/tiered/tieredStealth";
import { uniqueBloodthirstyFixture } from "../modifiers/unique/uniqueBloodthirsty";

/** The validated definition of one of the shipped themes in tme.themes.json */
const findShippedDefinition = (identifier: string): ThemeSchema => {
	const definition = themesPack.themes.find(
		(entry) => entry.identifier === identifier,
	);
	if (definition === undefined || !validateTheme(definition)) {
		throw new Error(`No valid shipped theme ${identifier}`);
	}
	return definition;
};

/** One of the shipped themes from tme.themes.json, enabled */
export const loadShippedTheme = (identifier: string): Theme => {
	return new Theme(findShippedDefinition(identifier));
};

/**
 * Every icon frame image a shipped theme can roll, as URLs. Leaves out
 * "AUTO", "NONE" and null entries, so a theme without frame art gives an
 * empty list.
 */
export const shippedThemeFrames = (identifier: string): string[] => {
	const pool = findShippedDefinition(identifier).appearance.icon?.frame ?? [];
	return pool
		.filter((frame): frame is string => {
			return frame !== null && frame !== "AUTO" && frame !== "NONE";
		})
		.map((frame) => generateBackgroundUrl(frame));
};

/**
 * An item of the given base and rarity themed by one of the shipped themes,
 * the same way the forge themes an item. Every call rolls the theme's pools
 * again, so the look and name change between calls just like between forged
 * items. Pick a base the theme can roll on: a greatsword for weapon themes,
 * a breastplate for themes that leave weapons out.
 */
export const themedItemFixture = (
	identifier: string,
	rarity: Rarity,
	base: Equipment,
): AbstractItem => {
	const theme = loadShippedTheme(identifier);
	const details = equipmentDetails[base];
	const item = new AbstractItem();
	item.rarity = rarity;
	item.base = base;
	item.currency = 3600;
	item.primary = [
		{ modifier: uniqueBloodthirstyFixture, float: 0.6 },
		{ modifier: tieredFuryFixture, float: 0.8 },
	];
	item.secondary = [{ modifier: tieredStealthFixture, float: 0.5 }];
	item.tertiary = [{ modifier: linearFortitudeFixture, float: 0.7 }];

	const pattern = theme.applyTo(item);
	item.name = formatItemName(pattern ?? DEFAULT_NAME_PATTERN, {
		rarity: RARITY_LABEL[item.rarity],
		adjective: details.adjectives[0],
		base: details.title,
	});
	return item;
};

/**
 * A themed item, as themedItemFixture rolls it, whose icon frame is the given
 * image instead of a rolled one.
 */
export const framedItemFixture = (
	identifier: string,
	rarity: Rarity,
	base: Equipment,
	frame: string,
): AbstractItem => {
	const item = themedItemFixture(identifier, rarity, base);
	item.appearance = { ...item.appearance, icon: { frame } };
	return item;
};
