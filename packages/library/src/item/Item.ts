import type { DeepPartial } from "@tme/shared/src/helpers/deepPartial.types";
import { namespace } from "@tme/shared/src/namespaceConfig";
import {
	type Item5e,
	ItemType,
	type StoredModifier,
} from "@tme/shared/src/types/item5e";
import { merge } from "ts-deepmerge";
import { Activity } from "../effects/activity/Activity";
import { Change } from "../effects/change/Change";
import type { AppliedModifier } from "../modifiers/Modifier";
import type { AbstractItem } from "./AbstractItem";
import type { EquipmentDetail } from "./equipment/equipment.details";
import { generateDescriptionV3 } from "./generateDescription";

/**
 * Represent a magic item from the 5e system view
 */
export class Item {
	private readonly abstractItem: AbstractItem;

	/** The item's base equipment, with its override applied */
	private readonly base: EquipmentDetail;

	private document: DeepPartial<Item5e> = {
		name: "Unset Item Name",
		system: {
			price: {
				value: 0,
				denomination: "gp",
			},
			description: {
				chat: "",
				value: "",
			},
			properties: ["mgc"],
			rarity: "common",
			attunement: 1,
			activities: {},
		},
	};

	public static create = (abstractItem: AbstractItem) => {
		return new Item(abstractItem);
	};

	constructor(abstractItem: AbstractItem) {
		this.abstractItem = abstractItem;
		this.base = abstractItem.getBaseDetail();

		this.addBase();
		this.addRarity();
		this.addName();
		this.addDescription();

		this.mergeItemChanges();
		this.mergeItemActivities();
	}

	private addBase = () => {
		this.merge({
			type: this.base.foundry.type,
			system: this.base.foundry.system,
		});

		this.merge({
			img: this.abstractItem.getImage(),
			system: {
				price: {
					value: this.abstractItem.currency + this.base.value,
				},
			},
		});
	};

	private addDescription = () => {
		// @ts-expect-error
		this.document.system.description.value = generateDescriptionV3(
			this.abstractItem,
		);
	};

	private addRarity = () => {
		this.merge({
			system: {
				rarity: this.abstractItem.rarity,
			},
		});
	};

	private addName = () => {
		this.merge({
			name: this.abstractItem.name,
		});
	};

	private mergeItemChanges = () => {
		const changes: Change[] = [
			...this.abstractItem.primary,
			...this.abstractItem.secondary,
			...this.abstractItem.tertiary,
		].flatMap(({ modifier, float }) => {
			return modifier.getItemChanges(float);
		});

		this.document = Change.applyAll(
			this.document,
			changes,
		) as typeof this.document;
	};

	private mergeItemActivities = () => {
		const baseActivities = Activity.createMultiple(
			this.base.foundry.activities ?? [],
		);

		const activities: Activity[] = [
			...this.abstractItem.primary,
			...this.abstractItem.secondary,
			...this.abstractItem.tertiary,
		].flatMap(({ modifier, float }) => {
			return modifier.getItemActivities(float);
		});

		this.document.system!.activities = Activity.activitiesToRecord([
			...baseActivities,
			...activities,
		]);
	};

	public merge = (document: DeepPartial<Item5e>) => {
		this.document = merge.withOptions(
			{ mergeArrays: true },
			this.document,
			document,
		) as typeof this.document;
		return this;
	};

	public export = (folder?: string) => {
		return {
			...this.document,
			flags: {
				[namespace.core.id]: {
					type: ItemType.MagicItem,
					base: this.abstractItem.base,
					appearance: this.abstractItem.appearance,
					theme: this.abstractItem.theme,
					artifact: this.abstractItem.artifact,
					description: this.abstractItem.description,
					lore: this.abstractItem.lore,
					primary: this.exportModifiers(this.abstractItem.primary),
					secondary: this.exportModifiers(this.abstractItem.secondary),
					tertiary: this.exportModifiers(this.abstractItem.tertiary),
				},
			},
			folder,
		};
	};

	/** Stores modifiers as references: identifier and float, never the definition */
	private exportModifiers = (mods: AppliedModifier[]): StoredModifier[] => {
		return mods.map((applied: AppliedModifier): StoredModifier => {
			return {
				identifier: applied.modifier.identifier,
				float: applied.float,
			};
		});
	};
}
