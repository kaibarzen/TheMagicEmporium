import type { Rarity } from "../item/item.types";
import type { Tag } from "../item/tag.types";
import { logger } from "../logger";
import { pickWeighted } from "../misc/pickWeighted";
import { Theme } from "./Theme";

export class ThemeRegistry {
	/** All themes mapped by their identifier, including disabled ones */
	public mapped: Record<string, Theme> = {};

	/** Themes that have weight and can be rolled */
	public weighted: Theme[] = [];

	/** Registers the theme definitions of one pack */
	public register = (definitions: unknown[], enabled: boolean): void => {
		for (const definition of definitions) {
			this.load(definition, enabled);
		}
	};

	/** Loads a single theme definition */
	public load = (definition: unknown, enabled: boolean): Theme | null => {
		const theme = Theme.create(definition, enabled);
		if (theme === null) {
			return null;
		}
		if (this.mapped[theme.identifier]) {
			logger.notification.gm.error(
				"Duplicate theme identifier, skipping entry",
				{ identifier: theme.identifier },
			);
			return null;
		}
		this.mapped[theme.identifier] = theme;
		if (theme.application.weight > 0) {
			this.weighted.push(theme);
		}
		return theme;
	};

	/**
	 * Picks a theme that may roll on an item with these tags and rarity,
	 * weighted by the themes' weights. Returns null when none fits.
	 */
	public pick = (tags: Tag[], rarity: Rarity): Theme | null => {
		const candidates = this.weighted.filter((theme) =>
			theme.canApply(tags, rarity),
		);
		return pickWeighted(candidates, (theme) => theme.application.weight);
	};
}

export const themeRegistry = new ThemeRegistry();
