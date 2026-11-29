import { Rarity } from "@tme/library/src/item/item.types";
import type {
	HazeStyle,
	RuneStyle,
} from "@tme/shared/src/types/itemAppearance";

/** The haze over the header art when the appearance leaves it on AUTO; null for none */
const RARITY_HAZE: Record<Rarity, HazeStyle | null> = {
	[Rarity.Common]: null,
	[Rarity.Uncommon]: null,
	[Rarity.Rare]: null,
	[Rarity.VeryRare]: null,
	[Rarity.Legendary]: null,
	[Rarity.Artifact]: "HEAT",
};

export const autoHaze = (rarity: Rarity): HazeStyle | null => {
	return RARITY_HAZE[rarity];
};

/** The ring behind the header art when the appearance leaves it on AUTO; null for none */
const RARITY_RUNES: Record<Rarity, RuneStyle | null> = {
	[Rarity.Common]: null,
	[Rarity.Uncommon]: null,
	[Rarity.Rare]: null,
	[Rarity.VeryRare]: null,
	[Rarity.Legendary]: null,
	[Rarity.Artifact]: "TRIGRAMS",
};

export const autoRunes = (rarity: Rarity): RuneStyle | null => {
	return RARITY_RUNES[rarity];
};
