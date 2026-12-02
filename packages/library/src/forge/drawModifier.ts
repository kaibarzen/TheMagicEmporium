import type { Tag } from "../item/tag.types";
import { logger } from "../logger";
import { pickWeighted } from "../misc/pickWeighted";
import type { Modifier } from "../modifiers/Modifier";
import type { Restriction } from "../modifiers/modifier.schema";
import type { Registry } from "../registry/Registry";
import type { ForgeProcess } from "./ForgeProcess";

/** What a draw may pick, on top of the item's own tags */
export interface DrawRules {
	/** Restrictions the drawn modifier may have */
	restrictions: readonly Restriction[];
	/** Tags the item counts as carrying for this draw only */
	extraTags: readonly Tag[];
	/**
	 * When not empty, only modifiers whose own whitelistedBy names one of
	 * these tags are drawn, so modifiers that fit any item are left out
	 */
	whitelistedBy: readonly Tag[];
}

/**
 * Draws a rollable modifier of the registry by weight among those that fit
 * the item: one of the rules' restrictions, not on the item yet, allowed by
 * its tags plus the extra tags, and whitelisted by one of the rules' tags
 * when any are given. Returns INTERNAL_EXHAUSTED, and tells everyone, when
 * none fits.
 */
export const drawModifier = (
	modifiers: Registry,
	process: ForgeProcess,
	rules: DrawRules,
): Modifier => {
	const candidates = modifiers.weighted.filter(
		(modifier: Modifier): boolean => {
			return (
				rules.restrictions.includes(modifier.application.restriction) &&
				isWhitelistedByAny(modifier, rules.whitelistedBy) &&
				process.fits(modifier, rules.extraTags)
			);
		},
	);
	const modifier = pickWeighted(
		candidates,
		(candidate: Modifier): number => candidate.application.weight,
	);
	if (modifier === null) {
		logger.notification.all.error("No valid modifier left for this slot", {
			process,
			rules,
		});
		return modifiers.mapped["INTERNAL_EXHAUSTED"];
	}
	return modifier;
};

const isWhitelistedByAny = (
	modifier: Modifier,
	tags: readonly Tag[],
): boolean => {
	if (tags.length === 0) {
		return true;
	}
	return modifier.application.whitelistedBy.some((tag: Tag): boolean =>
		tags.includes(tag),
	);
};
