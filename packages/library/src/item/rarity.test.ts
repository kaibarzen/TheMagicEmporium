import { describe, expect, it } from "bun:test";
import { Rarity } from "./item.types";
import { isRarity, RARITY_ORDER, rarityRank } from "./rarity";

describe("rarity", () => {
	it("orders every rarity exactly once", () => {
		// ARRANGE
		const rarities = Object.values(Rarity);

		// ACT
		const ordered = [...RARITY_ORDER].sort();

		// ASSERT
		expect(ordered).toEqual([...rarities].sort());
	});

	it("ranks artifacts above legendary items", () => {
		// ARRANGE & ACT
		const artifact = rarityRank(Rarity.Artifact);
		const legendary = rarityRank(Rarity.Legendary);

		// ASSERT
		expect(artifact).toBeGreaterThan(legendary);
	});

	it("recognises the dnd5e artifact rarity key", () => {
		// ARRANGE & ACT
		const result = isRarity("artifact");

		// ASSERT
		expect(result).toBe(true);
	});

	it("rejects values dnd5e does not use as a rarity", () => {
		// ARRANGE & ACT
		const results = ["", "mythic", null, undefined].map(isRarity);

		// ASSERT
		expect(results).toEqual([false, false, false, false]);
	});
});
