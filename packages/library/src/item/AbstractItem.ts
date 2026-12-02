import { namespace } from "@tme/shared/src/namespaceConfig";
import {
	type Item5e,
	ItemType,
	type StoredModifier,
} from "@tme/shared/src/types/item5e";
import type { ItemAppearance } from "@tme/shared/src/types/itemAppearance";
import { generateIconUrl } from "../misc/generateIconUrl";
import type { AppliedModifier } from "../modifiers/Modifier";
import { registry } from "../registry/Registry";
import type { BaseOverride } from "../schemas/item/baseOverride.schema";
import type { EquipmentDetail } from "./equipment/equipment.details";
import { Equipment } from "./equipment/equipment.types";
import { resolveBase } from "./equipment/resolveBase";
import { Rarity } from "./item.types";
import { RARITY_LABEL } from "./rarity";

/**
 * Represents an abstracted magic item, no fluff
 */
export class AbstractItem {
	public name = "Empty Abstraction Item Name";

	public rarity: Rarity = Rarity.Common;
	public base: Equipment = Equipment.Relic;

	/**
	 * Fields laid over the base equipment's details while forging, or null to
	 * use the preset as it is. Never saved: the forged Foundry document
	 * carries the result, so a loaded item has none
	 */
	public baseOverride: BaseOverride | null = null;

	/**
	 * URL of the item's image, as on the Foundry document, or null to derive
	 * it from the base equipment's icon
	 */
	public image: string | null = null;

	public currency = 0;

	/** Card customization; anything left out is derived from the item */
	public appearance: ItemAppearance = {};

	/** Identifier of the theme the forge rolled, or null for none */
	public theme: string | null = null;

	/**
	 * Identifier of the artifact the item was forged from, or null for none.
	 * Only a record of its origin: an artifact carries its whole modifier
	 * definitions, so it never needs its pack again
	 */
	public artifact: string | null = null;

	/**
	 * The item's properties, shown under its name, or null for none. Can be
	 * shared by many items; see documentation/ItemText.md
	 */
	public description: string | null = null;

	/**
	 * The story of this one item, shown on a plate below the header, or null
	 * for none. Only for custom or unique items; see documentation/ItemText.md
	 */
	public lore: string | null = null;

	public primary: AppliedModifier[] = [];
	public secondary: AppliedModifier[] = [];
	public tertiary: AppliedModifier[] = [];

	/**
	 * Creates an abstract item from a foundry item document
	 * TODO add validation for abstractItem creation
	 * @param document
	 */
	public static createFromDocument = (document: any): null | AbstractItem => {
		const data = document.flags[
			namespace.core.id
		] as Item5e["flags"][typeof namespace.core.id];

		if (!data) {
			return null;
		}

		if (data.type !== ItemType.MagicItem) {
			return null;
		}

		const item = new AbstractItem();
		item.base = data.base as Equipment;
		item.name = document.name;
		item.image = document.img;
		item.appearance = data.appearance ?? {};
		item.theme = data.theme ?? null;
		item.artifact = data.artifact ?? null;
		item.description = data.description ?? null;
		item.lore = data.lore ?? null;
		item.rarity = document.system.rarity as Rarity;

		if (document.system.price.denomination === "gp") {
			item.currency = document.system.price.value;
		}

		item.primary = AbstractItem.readModifiers(data.primary);
		item.secondary = AbstractItem.readModifiers(data.secondary);
		item.tertiary = AbstractItem.readModifiers(data.tertiary);

		return item;
	};

	/** Resolves stored modifier references through the registry */
	private static readModifiers = (
		stored: StoredModifier[],
	): AppliedModifier[] => {
		return stored.map((entry: StoredModifier): AppliedModifier => {
			return {
				modifier: registry.get(entry.identifier),
				float: entry.float,
			};
		});
	};

	/** The base equipment's details with the item's override applied */
	public getBaseDetail = (): EquipmentDetail => {
		return resolveBase(this.base, this.baseOverride);
	};

	/** URL of the item's image: the Foundry document's, or its base's icon */
	public getImage = (): string => {
		return this.image ?? generateIconUrl(this.getBaseDetail().icon);
	};

	public getNameWithoutRarity = (): string => {
		return this.name.replace(`${RARITY_LABEL[this.rarity]}`, "");
	};

	public getRarityLabel = (): string => {
		return RARITY_LABEL[this.rarity];
	};

	public getEquipmentLabel = (): string => {
		return this.getBaseDetail().title;
	};

	/**
	 * Whether the item rolled perfectly: at least three modifiers, all at their
	 * highest breakpoint
	 */
	public isPerfectRoll = (): boolean => {
		const all = this.getModifiers();
		if (all.length < 3) {
			return false;
		}
		return all.every((applied) =>
			applied.modifier.isHighestPossibleBreakpoint(applied.float),
		);
	};

	public getModifiers = (): AppliedModifier[] => {
		return [...this.primary, ...this.secondary, ...this.tertiary];
	};
}
