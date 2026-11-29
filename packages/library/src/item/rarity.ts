import { Rarity } from "./item.types";

/** Every rarity, from lowest to highest */
export const RARITY_ORDER: readonly Rarity[] = [
	Rarity.Common,
	Rarity.Uncommon,
	Rarity.Rare,
	Rarity.VeryRare,
	Rarity.Legendary,
	Rarity.Artifact,
];

/** How a rarity is written in item names and labels */
export const RARITY_LABEL: Record<Rarity, string> = {
	[Rarity.Common]: "Common",
	[Rarity.Uncommon]: "Uncommon",
	[Rarity.Rare]: "Rare",
	[Rarity.VeryRare]: "Very Rare",
	[Rarity.Legendary]: "Legendary",
	[Rarity.Artifact]: "Artifact",
};

/** The colour a rarity is known by: card accents and Foundry icon borders */
export const RARITY_COLOR: Record<Rarity, string> = {
	[Rarity.Common]: "#9d9d9d",
	[Rarity.Uncommon]: "#4fc978",
	[Rarity.Rare]: "#5b9de8",
	[Rarity.VeryRare]: "#b88ce8",
	[Rarity.Legendary]: "#ee7e3e",
	[Rarity.Artifact]: "#e0502a",
};

/** Position of the rarity in RARITY_ORDER; higher is rarer */
export const rarityRank = (rarity: Rarity): number => {
	return RARITY_ORDER.indexOf(rarity);
};

/** Whether the value is a rarity, such as a system.rarity read off a Foundry item */
export const isRarity = (value: unknown): value is Rarity => {
	return RARITY_ORDER.some((rarity: Rarity): boolean => rarity === value);
};
