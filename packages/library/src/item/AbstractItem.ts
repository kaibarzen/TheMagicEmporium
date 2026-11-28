import { namespace } from "@tme/shared/src/namespaceConfig";
import { type Item5e, ItemType } from "@tme/shared/src/types/item5e";
import type { ItemAppearance } from "@tme/shared/src/types/itemAppearance";
import type { AppliedModifier } from "../modifiers/Modifier";
import { registry } from "../registry/Registry";
import { equipmentDetails } from "./equipment/equipment.details";
import { Equipment } from "./equipment/equipment.types";
import { Rarity } from "./item.types";

// TODO Refactor: Unify this across the codebase
export const rarityLabel: Record<Rarity, string> = {
	[Rarity.Common]: "Common",
	[Rarity.Uncommon]: "Uncommon",
	[Rarity.Rare]: "Rare",
	[Rarity.VeryRare]: "Very Rare",
	[Rarity.Legendary]: "Legendary",
};

/**
 * Represents an abstracted magic item, no fluff
 */
export class AbstractItem {
	public name = "Empty Abstraction Item Name";

	public rarity: Rarity = Rarity.Common;
	public base: Equipment = Equipment.Relic;

	public currency = 0;

	/** Card customization; anything left out is derived from the item */
	public appearance: ItemAppearance = {};

	/** Identifier of the theme the forge rolled, or null for none */
	public theme: string | null = null;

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
		item.appearance = data.appearance ?? {};
		item.theme = data.theme ?? null;
		item.description = data.description ?? null;
		item.lore = data.lore ?? null;
		item.rarity = document.system.rarity as Rarity;

		if (document.system.price.denomination === "gp") {
			item.currency = document.system.price.value;
		}

		data.primary.forEach((rawMod) => {
			const modifier = registry.get(rawMod.identifier);
			if (!modifier) return;
			item.primary.push({ modifier, float: rawMod.float });
		});

		data.secondary.forEach((rawMod) => {
			const modifier = registry.get(rawMod.identifier);
			if (!modifier) return;
			item.secondary.push({ modifier, float: rawMod.float });
		});

		data.tertiary.forEach((rawMod) => {
			const modifier = registry.get(rawMod.identifier);
			if (!modifier) return;
			item.tertiary.push({ modifier, float: rawMod.float });
		});

		return item;
	};

	public getNameWithoutRarity = (): string => {
		return this.name.replace(`${rarityLabel[this.rarity]}`, "");
	};

	public getRarityLabel = (): string => {
		return rarityLabel[this.rarity];
	};

	public getEquipmentLabel = (): string => {
		return equipmentDetails[this.base].title;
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
