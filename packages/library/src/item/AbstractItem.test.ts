import { describe, expect, it } from "bun:test";
import { AbstractItem } from "./AbstractItem";
import { Equipment } from "./equipment/equipment.types";
import { Item } from "./Item";
import { Rarity } from "./item.types";

const createItem = (
	description: string | null,
	lore: string | null,
): AbstractItem => {
	const item = new AbstractItem();
	item.name = "Ring of Tides";
	item.rarity = Rarity.Rare;
	item.base = Equipment.Relic;
	item.description = description;
	item.lore = lore;
	return item;
};

/** Saves the item as a Foundry document and reads it back */
const roundTrip = (item: AbstractItem): AbstractItem | null => {
	return AbstractItem.createFromDocument(Item.create(item).export());
};

describe("AbstractItem", () => {
	it("keeps its description and lore through a save and load", () => {
		// ARRANGE
		const item = createItem("Damp to the touch.", "Lost by a queen at sea.");

		// ACT
		const loaded = roundTrip(item);

		// ASSERT
		expect(loaded?.description).toBe("Damp to the touch.");
		expect(loaded?.lore).toBe("Lost by a queen at sea.");
	});

	it("has no description or lore when none were saved", () => {
		// ARRANGE
		const item = createItem(null, null);

		// ACT
		const loaded = roundTrip(item);

		// ASSERT
		expect(loaded?.description).toBeNull();
		expect(loaded?.lore).toBeNull();
	});
});
