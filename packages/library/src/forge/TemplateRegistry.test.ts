import { describe, expect, it } from "bun:test";
import { Rarity } from "../item/item.types";
import { Restriction } from "../modifiers/modifier.schema";
import { TemplateRegistry } from "./TemplateRegistry";

const template = (identifier: string, rarity: Rarity): object => {
	return {
		identifier,
		rarity,
		weight: 100,
		slots: ["PRIMARY"],
		points: 1,
		luck: 0,
		gold: { min: 10, additional: 10, equipmentValueImpact: 0.5 },
		appearance: { modifierBackground: 0, theme: 0 },
	};
};

describe("TemplateRegistry", () => {
	it("picks only templates of the requested rarity", () => {
		// ARRANGE
		const registry = new TemplateRegistry();
		registry.register(
			[
				template("TEST.COMMON", Rarity.Common),
				template("TEST.RARE", Rarity.Rare),
			],
			true,
		);

		// ACT
		const picked = registry.pick(Rarity.Rare);

		// ASSERT
		expect(picked?.identifier).toBe("TEST.RARE");
	});

	it("hands out a copy the forge can change freely", () => {
		// ARRANGE
		const registry = new TemplateRegistry();
		registry.register([template("TEST.COMMON", Rarity.Common)], true);

		// ACT
		const picked = registry.pick(Rarity.Common);
		picked?.slots.push(Restriction.Secondary);

		// ASSERT
		expect(registry.mapped["TEST.COMMON"]?.slots).toEqual(["PRIMARY"]);
	});

	it("rejects a template with an unknown field", () => {
		// ARRANGE
		const registry = new TemplateRegistry();

		// ACT
		const loaded = registry.load(
			{ ...template("TEST.TYPO", Rarity.Common), addBackground: true },
			true,
		);

		// ASSERT
		expect(loaded).toBeNull();
	});

	it("never rolls templates of a disabled pack", () => {
		// ARRANGE
		const registry = new TemplateRegistry();

		// ACT
		registry.register([template("TEST.OFF", Rarity.Common)], false);

		// ASSERT
		expect(registry.pick(Rarity.Common)).toBeNull();
	});
});
