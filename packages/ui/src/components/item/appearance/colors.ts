import { Rarity } from "@tme/library/src/item/item.types";
import type { CSSProperties } from "react";
import { type Metal, metalVars, RARITY_METAL } from "../metal/metal";
import { COLOR_CYCLE_CLASS } from "./colorCycle";

export const RARITY_COLOR: Record<Rarity, string> = {
	[Rarity.Common]: "#9d9d9d",
	[Rarity.Uncommon]: "#4fc978",
	[Rarity.Rare]: "#5b9de8",
	[Rarity.VeryRare]: "#b88ce8",
	[Rarity.Legendary]: "#ee7e3e",
};

/** The two colours a card is themed with */
export interface CardColors {
	/** Label, pips, seal, glows and the legendary ember */
	accent: string;
	/** Frame, corners, rules, dividers, footer and clouds */
	metal: Metal;
	/**
	 * True when either colour follows a colour cycle. Whatever wears the
	 * colours then needs colorClassName as well, to run the cycle.
	 */
	cycles: boolean;
}

/** The colours a card of the given rarity wears when nothing overrides them */
export const rarityColors = (rarity: Rarity): CardColors => {
	return {
		accent: RARITY_COLOR[rarity],
		metal: RARITY_METAL[rarity],
		cycles: false,
	};
};

/** Custom properties that make everything below wear the given colours */
export const colorStyle = (colors: CardColors): CSSProperties => {
	return {
		...metalVars(colors.metal),
		"--rarity-color": colors.accent,
		// The legendary ember burns in the accent, which is ember orange by default
		"--ember": colors.accent,
	} as CSSProperties;
};

/** Class that runs the colours' cycle, or undefined for colours that hold still */
export const colorClassName = (colors: CardColors): string | undefined => {
	if (!colors.cycles) {
		return undefined;
	}
	return COLOR_CYCLE_CLASS;
};
