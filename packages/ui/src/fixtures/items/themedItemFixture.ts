import {
	DEFAULT_NAME_PATTERN,
	formatItemName,
} from "@tme/library/src/forge/itemName";
import { AbstractItem } from "@tme/library/src/item/AbstractItem";
import { equipmentRarity } from "@tme/library/src/item/equipment/equipment.adjectives";
import { equipmentDetails } from "@tme/library/src/item/equipment/equipment.details";
import type { Equipment } from "@tme/library/src/item/equipment/equipment.types";
import type { Rarity } from "@tme/library/src/item/item.types";
import { Theme } from "@tme/library/src/themes/Theme";
import themesPack from "../../../../../apps/core/public/packs/tme.themes.json";
import { linearFortitudeFixture } from "../modifiers/linear/linearFortitude";
import { tieredFuryFixture } from "../modifiers/tiered/tieredFury";
import { tieredStealthFixture } from "../modifiers/tiered/tieredStealth";
import { uniqueBloodthirstyFixture } from "../modifiers/unique/uniqueBloodthirsty";

const loadShippedTheme = (identifier: string): Theme => {
	const definition = themesPack.themes.find(
		(entry) => entry.identifier === identifier,
	);
	const theme =
		definition === undefined ? null : Theme.create(definition, true);
	if (theme === null) {
		throw new Error(`No valid shipped theme ${identifier}`);
	}
	return theme;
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
		rarity: equipmentRarity[item.rarity],
		adjective: details.adjectives[0],
		base: details.title,
	});
	return item;
};
