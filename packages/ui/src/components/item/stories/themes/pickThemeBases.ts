import { equipmentDetails } from "@tme/library/src/item/equipment/equipment.details";
import { Equipment } from "@tme/library/src/item/equipment/equipment.types";
import type { Rarity } from "@tme/library/src/item/item.types";
import { loadShippedTheme } from "../../../../fixtures/items/themedItemFixture";

/**
 * Bases a theme story draws from, in order, mixing weapons, armor and
 * accessories so each shows a different icon. Weapon-only themes and themes
 * that leave weapons out still find enough bases they can roll on.
 */
const CANDIDATE_BASES: Equipment[] = [
	Equipment.Greatsword,
	Equipment.Breastplate,
	Equipment.Longbow,
	Equipment.Shield,
	Equipment.Dagger,
	Equipment.Amulet,
	Equipment.Battleaxe,
	Equipment.Ring,
];

/** The first `count` candidate bases a shipped theme can roll on at a rarity */
export const pickThemeBases = (
	identifier: string,
	rarity: Rarity,
	count: number,
): Equipment[] => {
	const theme = loadShippedTheme(identifier);
	const bases = CANDIDATE_BASES.filter((base) => {
		return theme.canApply(equipmentDetails[base].tags, rarity);
	}).slice(0, count);
	if (bases.length === 0) {
		throw new Error(`Theme ${identifier} rolls on no base at ${rarity}`);
	}
	return bases;
};
