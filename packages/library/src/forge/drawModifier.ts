import type { Tag } from "../item/tag.types";
import { logger } from "../logger";
import { pickWeighted } from "../misc/pickWeighted";
import type { Modifier } from "../modifiers/Modifier";
import type { Restriction } from "../modifiers/modifier.schema";
import type { Registry } from "../registry/Registry";
import type { ForgeProcess } from "./ForgeProcess";

/**
 * Draws a rollable modifier of the registry by weight among those that fit
 * the item: one of the given restrictions, not on the item yet, and allowed
 * by its tags plus the extra tags. Returns INTERNAL_EXHAUSTED, and tells
 * everyone, when none fits.
 */
export const drawModifier = (
	modifiers: Registry,
	process: ForgeProcess,
	restrictions: readonly Restriction[],
	extraTags: readonly Tag[],
): Modifier => {
	const candidates = modifiers.weighted.filter(
		(modifier: Modifier): boolean => {
			return (
				restrictions.includes(modifier.application.restriction) &&
				process.fits(modifier, extraTags)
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
			restrictions,
			extraTags,
		});
		return modifiers.mapped["INTERNAL_EXHAUSTED"];
	}
	return modifier;
};
