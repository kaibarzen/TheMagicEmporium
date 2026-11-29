import { Rarity } from "@tme/library/src/item/item.types";
import type {
	BorderStyle,
	CrackStyle,
} from "@tme/shared/src/types/itemAppearance";

/** The border glow when the appearance leaves it on AUTO; null for none */
const RARITY_BORDER: Record<Rarity, BorderStyle | null> = {
	[Rarity.Common]: null,
	[Rarity.Uncommon]: null,
	[Rarity.Rare]: null,
	[Rarity.VeryRare]: null,
	[Rarity.Legendary]: null,
	[Rarity.Artifact]: "CHASE",
};

export const autoBorder = (rarity: Rarity): BorderStyle | null => {
	return RARITY_BORDER[rarity];
};

/** The frame cracks when the appearance leaves them on AUTO; null for none */
const RARITY_CRACKS: Record<Rarity, CrackStyle | null> = {
	[Rarity.Common]: null,
	[Rarity.Uncommon]: null,
	[Rarity.Rare]: null,
	[Rarity.VeryRare]: null,
	[Rarity.Legendary]: null,
	[Rarity.Artifact]: null,
};

export const autoCracks = (rarity: Rarity): CrackStyle | null => {
	return RARITY_CRACKS[rarity];
};
