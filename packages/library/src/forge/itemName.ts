/**
 * Placeholders a name pattern can use, written as {placeholder}.
 * - rarity is the rarity word ("Very Rare")
 * - adjective is a random adjective of the base equipment ("Sturdy")
 * - base is the equipment name, or one of its alt titles ("Longsword")
 */
export type NamePlaceholder = "rarity" | "adjective" | "base";

/** The pattern every item is named with unless its theme picks another */
export const DEFAULT_NAME_PATTERN = "{rarity} {adjective} {base}";

/**
 * Fills the placeholders of a name pattern. Empty values (an equipment
 * without adjectives) leave no double or trailing spaces behind.
 */
export const formatItemName = (
	pattern: string,
	values: Record<NamePlaceholder, string>,
): string => {
	let name = pattern;
	for (const [placeholder, value] of Object.entries(values)) {
		name = name.replaceAll(`{${placeholder}}`, value);
	}
	return name.replace(/\s+/g, " ").trim();
};
