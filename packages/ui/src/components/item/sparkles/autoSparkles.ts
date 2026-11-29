import { Rarity } from "@tme/library/src/item/item.types";
import type { SparkleStyle } from "@tme/shared/src/types/itemAppearance";

/** The sparkle colour when the appearance leaves it on AUTO: the accent for artifacts */
const RARITY_SPARKLE_STYLE: Record<Rarity, SparkleStyle> = {
	[Rarity.Common]: "MAGIC",
	[Rarity.Uncommon]: "MAGIC",
	[Rarity.Rare]: "MAGIC",
	[Rarity.VeryRare]: "MAGIC",
	[Rarity.Legendary]: "MAGIC",
	[Rarity.Artifact]: "ACCENT",
};

export const autoSparkleStyle = (rarity: Rarity): SparkleStyle => {
	return RARITY_SPARKLE_STYLE[rarity];
};

/** True when the rarity sparkles on AUTO whatever it rolled: artifacts are one of a kind */
export const alwaysSparkles = (rarity: Rarity): boolean => {
	return rarity === Rarity.Artifact;
};
