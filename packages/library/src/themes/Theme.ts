import type {
	BackgroundEdge,
	ItemAppearance,
} from "@tme/shared/src/types/itemAppearance";
import type { AbstractItem } from "../item/AbstractItem";
import type { Rarity } from "../item/item.types";
import type { Tag } from "../item/tag.types";
import { logger } from "../logger";
import { generateBackgroundUrl } from "../misc/generateBackgroundUrl";
import { pickRandom } from "../misc/pickRandom";
import {
	type ThemeApplication,
	type ThemeSchema,
	validateTheme,
} from "../schemas/themes/theme.schema";
import type {
	Pool,
	ThemeAppearance,
	ThemeEdge,
} from "../schemas/themes/themeAppearance.schema";

/**
 * A picked value with {backgroundPath} expanded in every string it holds, so
 * a whole object pick (such as sprites and their images) resolves like a
 * plain image path. Returns a copy, so rolled appearances never share an object.
 */
const expandPaths = (value: unknown): unknown => {
	if (typeof value === "string") {
		return generateBackgroundUrl(value);
	}
	if (Array.isArray(value)) {
		return value.map(expandPaths);
	}
	if (typeof value === "object" && value !== null) {
		const expanded: Record<string, unknown> = {};
		for (const [key, field] of Object.entries(value)) {
			expanded[key] = expandPaths(field);
		}
		return expanded;
	}
	return value;
};

/**
 * Picks one value from every pool, walking the sections recursively. A null
 * pick leaves the field out, and so does a section where every pick was null.
 */
const rollPools = (pools: object): Record<string, unknown> => {
	const rolled: Record<string, unknown> = {};
	for (const [key, value] of Object.entries(pools)) {
		if (Array.isArray(value)) {
			const picked: unknown = pickRandom(value);
			if (picked !== null) {
				rolled[key] = expandPaths(picked);
			}
		} else if (typeof value === "object" && value !== null) {
			const rolledSection = rollPools(value);
			if (Object.keys(rolledSection).length > 0) {
				rolled[key] = rolledSection;
			}
		}
	}
	return rolled;
};

/** The sections of an appearance; every field inside a section is one value */
const SECTIONS = [
	"colors",
	"background",
	"header",
	"icon",
	"effects",
] as const satisfies readonly (keyof ItemAppearance)[];

type Section = (typeof SECTIONS)[number];

/** Both versions of one section laid together, the rolled fields winning */
const overlaySection = <K extends Section>(
	base: ItemAppearance,
	rolled: ItemAppearance,
	section: K,
): ItemAppearance[K] => {
	return { ...base[section], ...rolled[section] };
};

/**
 * Lays a rolled appearance over another: every section keeps the fields the
 * roll leaves out, and every rolled field replaces the old value whole, so an
 * object value such as an edge or sprites never mixes with the one it replaces.
 */
const overlayAppearance = (
	base: ItemAppearance,
	rolled: ItemAppearance,
): ItemAppearance => {
	const overlaid: ItemAppearance = { ...base, ...rolled };
	for (const section of SECTIONS) {
		if (base[section] !== undefined && rolled[section] !== undefined) {
			Object.assign(overlaid, {
				[section]: overlaySection(base, rolled, section),
			});
		}
	}
	return overlaid;
};

/** A fresh turned-off edge, so rolled appearances never share an object */
const hiddenEdge = (): BackgroundEdge => {
	return { image: "NONE" };
};

/**
 * Picks one edge entry and turns it into both card edges: the picked edge on
 * its side and the other side off, so the card never shows both. null turns
 * both off, so AUTO can't add edges from the background either.
 */
const rollEdge = (
	pool: Pool<ThemeEdge>,
): NonNullable<ItemAppearance["background"]> => {
	const picked = pickRandom(pool);
	if (picked === null) {
		return { top: hiddenEdge(), bottom: hiddenEdge() };
	}
	const shown: BackgroundEdge = { image: generateBackgroundUrl(picked.image) };
	if (picked.blur !== undefined) {
		shown.blur = picked.blur;
	}
	if (picked.side === "TOP") {
		return { top: shown, bottom: hiddenEdge() };
	}
	return { top: hiddenEdge(), bottom: shown };
};

/**
 * Separates the edge pool from the plain pools. The edge pool's entries are
 * objects that set two fields at once, so rollPools can't roll them.
 */
const splitEdge = (
	appearance: ThemeAppearance,
): { pools: ThemeAppearance; edge: Pool<ThemeEdge> | null } => {
	const background = appearance.background;
	if (background?.edge === undefined) {
		return { pools: appearance, edge: null };
	}
	const backgroundPools = { ...background };
	delete backgroundPools.edge;
	return {
		pools: { ...appearance, background: backgroundPools },
		edge: background.edge,
	};
};

/**
 * A curated card look the forge may roll onto an item: an appearance and
 * optional name patterns and descriptions, each value picked from a pool so themed items
 * still differ from each other.
 */
export class Theme {
	public readonly identifier: string;
	public readonly application: ThemeApplication;
	private readonly name: Pool<string> | null;
	private readonly description: Pool<string> | null;
	private readonly appearance: ThemeAppearance;
	private readonly edge: Pool<ThemeEdge> | null;

	/**
	 * Validates a theme definition. A theme from a disabled pack still loads,
	 * so items that rolled it keep resolving, but its weight drops to 0.
	 */
	public static create = (
		definition: unknown,
		enabled: boolean,
	): Theme | null => {
		if (!validateTheme(definition)) {
			logger.notification.gm.error("Invalid theme definition, skipping entry", {
				definition,
				errors: validateTheme.errors,
			});
			return null;
		}
		if (enabled) {
			return new Theme(definition);
		}
		return new Theme({
			...definition,
			application: { ...definition.application, weight: 0 },
		});
	};

	constructor(definition: ThemeSchema) {
		this.identifier = definition.identifier;
		this.application = definition.application;
		this.name = definition.name ?? null;
		this.description = definition.description ?? null;
		const split = splitEdge(definition.appearance);
		this.appearance = split.pools;
		this.edge = split.edge;
	}

	/** Whether the theme may roll on an item with these tags and rarity */
	public canApply = (tags: Tag[], rarity: Rarity): boolean => {
		const application = this.application;
		if (
			application.rarities.length > 0 &&
			!application.rarities.includes(rarity)
		) {
			return false;
		}
		if (
			application.whitelistedBy.length > 0 &&
			!application.whitelistedBy.some((tag) => tags.includes(tag))
		) {
			return false;
		}
		if (application.blacklistedBy.some((tag) => tags.includes(tag))) {
			return false;
		}
		return true;
	};

	/**
	 * Picks one value per field. The result holds only the fields the theme
	 * changes, ready to merge over the item's appearance.
	 */
	public rollAppearance = (): ItemAppearance => {
		// The schema allows only values that fit their ItemAppearance field, so
		// the picks have the same shape as the appearance they were drawn for
		const appearance = rollPools(this.appearance) as ItemAppearance;
		if (this.edge === null) {
			return appearance;
		}
		return overlayAppearance(appearance, { background: rollEdge(this.edge) });
	};

	/**
	 * Themes the item: records the theme, lays a freshly rolled appearance
	 * over the item's own (each rolled field replacing the item's whole) and describes it if the theme picked a description.
	 * Returns the name pattern the theme picked, or null to keep the default
	 * name.
	 */
	public applyTo = (item: AbstractItem): string | null => {
		item.theme = this.identifier;
		item.appearance = overlayAppearance(item.appearance, this.rollAppearance());
		const description = this.rollDescription();
		if (description !== null) {
			item.description = description;
		}
		return this.rollNamePattern();
	};

	/** Picks a description, or null to keep the item's own */
	public rollDescription = (): string | null => {
		if (this.description === null) {
			return null;
		}
		return pickRandom(this.description);
	};

	/** Picks a name pattern, or null to keep the default name */
	public rollNamePattern = (): string | null => {
		if (this.name === null) {
			return null;
		}
		return pickRandom(this.name);
	};
}
