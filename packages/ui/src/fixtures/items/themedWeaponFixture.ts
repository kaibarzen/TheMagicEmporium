import {
	DEFAULT_NAME_PATTERN,
	formatItemName,
} from "@tme/library/src/forge/itemName";
import { AbstractItem } from "@tme/library/src/item/AbstractItem";
import { equipmentRarity } from "@tme/library/src/item/equipment/equipment.adjectives";
import { Equipment } from "@tme/library/src/item/equipment/equipment.types";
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
 * A greatsword of the given rarity themed by one of the shipped themes, the
 * same way the forge themes an item. Every call rolls the theme's pools
 * again, so the look and name change between calls just like between forged
 * items.
 */
export const themedWeaponFixture = (
	identifier: string,
	rarity: Rarity,
): AbstractItem => {
	const theme = loadShippedTheme(identifier);
	const item = new AbstractItem();
	item.rarity = rarity;
	item.base = Equipment.Greatsword;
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
		adjective: "Keen",
		base: "Greatsword",
	});
	return item;
};
