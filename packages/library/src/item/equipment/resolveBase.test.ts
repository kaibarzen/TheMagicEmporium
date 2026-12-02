import { describe, expect, it } from "bun:test";
import { equipmentDetails } from "./equipment.details";
import { Equipment } from "./equipment.types";
import { resolveBase } from "./resolveBase";

describe("resolveBase", () => {
	it("gives the preset unchanged when nothing is overridden", () => {
		// ARRANGE & ACT
		const base = resolveBase(Equipment.Greatsword, null);

		// ASSERT
		expect(base).toEqual(equipmentDetails[Equipment.Greatsword]);
	});

	it("merges nested Foundry data field by field", () => {
		// ARRANGE & ACT
		const base = resolveBase(Equipment.Greatsword, {
			foundry: { system: { range: { value: 10 } } },
		});

		// ASSERT
		expect(base.foundry.system.range).toEqual({
			value: 10,
			long: null,
			units: "ft",
		});
	});

	it("replaces arrays whole instead of appending to them", () => {
		// ARRANGE & ACT
		const base = resolveBase(Equipment.Greatsword, {
			foundry: { system: { properties: ["mgc"] } },
		});

		// ASSERT
		expect(base.foundry.system.properties).toEqual(["mgc"]);
	});

	it("never changes the shared preset", () => {
		// ARRANGE
		const before = structuredClone(equipmentDetails[Equipment.Greatsword]);

		// ACT
		resolveBase(Equipment.Greatsword, {
			value: 999,
			foundry: { system: { damage: { base: { number: 9 } } } },
		});

		// ASSERT
		expect(equipmentDetails[Equipment.Greatsword]).toEqual(before);
	});
});
