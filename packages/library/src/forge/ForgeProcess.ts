import { AbstractItem } from "../item/AbstractItem";
import type { Equipment } from "../item/equipment/equipment.types";
import { Item } from "../item/Item";
import type { Rarity } from "../item/item.types";
import type { Tag } from "../item/tag.types";
import type { AppliedModifier, Modifier } from "../modifiers/Modifier";
import { Restriction } from "../modifiers/modifier.schema";
import type { BaseOverride } from "../schemas/item/baseOverride.schema";
import { getFolder } from "./getFolder";

export class ForgeProcess {
	public tags: Tag[] = [];
	public abstractItem: AbstractItem = new AbstractItem();
	public existingIdentifiers: string[] = [];

	/** Sets the base equipment, optionally overridden, and takes on its tags */
	public setBase = (
		equipment: Equipment,
		override: BaseOverride | null = null,
	): void => {
		this.abstractItem.base = equipment;
		this.abstractItem.baseOverride = override;
		this.tags = [...this.tags, ...this.abstractItem.getBaseDetail().tags];
	};

	/** Adds tags to the item, which decide the modifiers that may roll on it */
	public addTags = (tags: readonly Tag[]): void => {
		this.tags = [...this.tags, ...tags];
	};

	public setRarity = (rarity: Rarity): void => {
		this.abstractItem.rarity = rarity;
	};

	/**
	 * Whether the modifier fits the item, whatever its slot: it is not on the
	 * item yet, and the item's tags plus the extra tags pass its whitelist and
	 * blacklist.
	 */
	public fits = (modifier: Modifier, extraTags: readonly Tag[]): boolean => {
		if (this.hasModifier(modifier.identifier)) {
			return false;
		}

		const tags = [...this.tags, ...extraTags];
		const application = modifier.application;

		if (
			application.whitelistedBy.length > 0 &&
			!application.whitelistedBy.some((tag: Tag): boolean => tags.includes(tag))
		) {
			return false;
		}

		if (
			application.blacklistedBy.some((tag: Tag): boolean => tags.includes(tag))
		) {
			return false;
		}

		return true;
	};

	/** Whether a modifier with this identifier is on the item already */
	public hasModifier = (identifier: string): boolean => {
		return this.existingIdentifiers.includes(identifier);
	};

	/**
	 * Adds a modifier to the given slot and records its side-effects (tags, identifier).
	 * Pass data = { float } for float-based modifiers, or null otherwise.
	 */
	public addModifier = (
		slot: Restriction,
		modifier: Modifier,
		float: number,
	): void => {
		const applied: AppliedModifier = { modifier, float };

		switch (slot) {
			case Restriction.Primary:
				this.abstractItem.primary.push(applied);
				break;
			case Restriction.Secondary:
				this.abstractItem.secondary.push(applied);
				break;
			case Restriction.Tertiary:
				this.abstractItem.tertiary.push(applied);
				break;
		}

		this.existingIdentifiers.push(modifier.identifier);

		if (modifier.application.applies.length > 0) {
			this.tags = [...this.tags, ...modifier.application.applies];
		}
	};

	// TODO This should rather be part of AbstractItem or item class ?
	public addToFolder = async (): Promise<void> => {
		const folder = await getFolder();
		const document = Item.create(this.abstractItem).export(folder.id);
		// @ts-expect-error
		await game.items.documentClass.create(document);
	};
}
