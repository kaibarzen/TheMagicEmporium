import { describe, expect, it } from "bun:test";
import { namespace } from "@tme/shared/src/namespaceConfig";
import { Artifact } from "../artifacts/Artifact";
import { registry } from "../registry/Registry";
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

/**
 * An artifact with one modifier that only artifacts use: it is registered
 * with weight 0, as artifact-only modifiers are in the packs
 */
const forgeArtifact = (): AbstractItem => {
	if (registry.mapped["TEST.ARTIFACT_ONLY"] === undefined) {
		registry.register(
			[
				{
					identifier: "TEST.ARTIFACT_ONLY",
					type: "INDEPENDENT",
					application: { weight: 0, restriction: "PRIMARY" },
					breakpoints: [
						{ min: 0, flavor: { title: "Artifact Only", description: "Kept" } },
					],
				},
			],
			true,
		);
	}
	const artifact = Artifact.create({
		identifier: "TEST.ROUND_TRIP",
		name: "The Round Trip",
		base: {
			equipment: "GREATSWORD",
			value: 500,
			icon: "artifacts/pyre.png",
			foundry: { system: { damage: { base: { number: 3 } } } },
		},
		currency: 900,
		appearance: { effects: { embers: "FIRE" } },
		modifiers: [
			{
				type: "FIXED",
				slot: "SECONDARY",
				identifier: "TEST.ARTIFACT_ONLY",
				float: { type: "SET", value: 0.75 },
			},
		],
	});
	if (artifact === null) {
		throw new Error("Test artifact definition is invalid");
	}
	return artifact.forge(registry).abstractItem;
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
	it("stores an artifact's modifiers as references only", () => {
		// ARRANGE
		const item = forgeArtifact();

		// ACT
		const document = Item.create(item).export();

		// ASSERT
		expect(document.flags[namespace.core.id].secondary).toEqual([
			{ identifier: "TEST.ARTIFACT_ONLY", float: 0.75 },
		]);
	});

	it("resolves an artifact's modifiers through the registry when loaded", () => {
		// ARRANGE
		const item = forgeArtifact();

		// ACT
		const loaded = roundTrip(item);

		// ASSERT
		expect(loaded?.secondary[0].modifier).toBe(
			registry.mapped["TEST.ARTIFACT_ONLY"],
		);
		expect(loaded?.secondary[0].float).toBe(0.75);
	});

	it("keeps an artifact's origin, image and appearance through a save and load", () => {
		// ARRANGE
		const item = forgeArtifact();

		// ACT
		const loaded = roundTrip(item);

		// ASSERT
		expect(loaded?.artifact).toBe("TEST.ROUND_TRIP");
		expect(loaded?.rarity).toBe(Rarity.Artifact);
		expect(loaded?.getImage()).toBe(
			"modules/the-magic-emporium/icons/artifacts/pyre.png",
		);
		expect(loaded?.appearance).toEqual({ effects: { embers: "FIRE" } });
	});

	it("bakes the base override into the Foundry document", () => {
		// ARRANGE
		const item = forgeArtifact();

		// ACT
		const document = Item.create(item).export();

		// ASSERT
		expect(document.system?.price?.value).toBe(1400);
		expect(document.img).toBe(
			"modules/the-magic-emporium/icons/artifacts/pyre.png",
		);
		expect(document.system?.damage?.base?.number).toBe(3);
		expect(document.system?.damage?.base?.denomination).toBe(6);
	});

	it("saves no base override on the item", () => {
		// ARRANGE
		const item = forgeArtifact();

		// ACT
		const document = Item.create(item).export();

		// ASSERT
		expect(Object.keys(document.flags[namespace.core.id])).not.toContain(
			"baseOverride",
		);
	});
});
