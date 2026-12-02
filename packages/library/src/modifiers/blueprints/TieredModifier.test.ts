import { describe, expect, it } from "bun:test";
import { Mode } from "../../effects/activeEffects/ActiveEffect";
import { TieredModifier } from "./TieredModifier";

/** A modifier whose breakpoints give -1, 0 or +1, with a drawback tier below 0 */
const signedDefinition = {
	identifier: "TEST.SIGNED",
	type: "TIERED",
	application: {
		weight: 0,
		restriction: "SECONDARY",
		whitelistedBy: [],
		blacklistedBy: [],
		applies: [],
	},
	breakpoints: [
		{ min: 0, value: -1 },
		{ min: 0.4, value: 0 },
		{ min: 0.7, value: 1 },
	],
	tiers: [
		{
			min: -1,
			flavor: { title: "Loss", description: "Decreases by 1" },
			activeEffects: [
				{
					type: "ACTIVE_EFFECT",
					changes: [
						{ key: "system.abilities.str.value", mode: "ADD", value: "-1" },
					],
				},
			],
		},
		{
			min: 0,
			flavor: { title: "Push", description: "Unchanged" },
		},
		{
			min: 1,
			flavor: { title: "Win", description: "Increases by 1" },
			activeEffects: [
				{
					type: "ACTIVE_EFFECT",
					changes: [
						{ key: "system.abilities.str.value", mode: "ADD", value: "1" },
					],
				},
			],
		},
	],
};

const createSigned = (): TieredModifier => {
	const modifier = TieredModifier.create({
		definition: structuredClone(signedDefinition),
		enabled: true,
	});
	if (!modifier) {
		throw new Error("TEST.SIGNED failed to validate");
	}
	return modifier;
};

describe("TieredModifier", () => {
	it("accepts tiers below zero", () => {
		// ARRANGE & ACT
		const modifier = TieredModifier.create({
			definition: structuredClone(signedDefinition),
			enabled: true,
		});

		// ASSERT
		expect(modifier).not.toBeNull();
	});

	it("describes a low float with its drawback tier", () => {
		// ARRANGE
		const modifier = createSigned();

		// ACT
		const flavor = modifier.getDescription(0.1);

		// ASSERT
		expect(flavor.title).toBe("Loss");
	});

	it("applies the drawback tier's negative change", () => {
		// ARRANGE
		const modifier = createSigned();

		// ACT
		const effects = modifier.getActiveEffects([0.1]);

		// ASSERT
		expect(effects.map((effect) => effect.document.changes)).toEqual([
			[{ key: "system.abilities.str.value", mode: Mode.Add, value: "-1" }],
		]);
	});

	it("applies nothing on the zero tier", () => {
		// ARRANGE
		const modifier = createSigned();

		// ACT
		const effects = modifier.getActiveEffects([0.5]);

		// ASSERT
		expect(effects).toEqual([]);
	});

	it("applies the lowest tier when the sum falls below every tier", () => {
		// ARRANGE
		const modifier = createSigned();

		// ACT
		const effects = modifier.getActiveEffects([0.1, 0.1]);

		// ASSERT
		expect(effects.map((effect) => effect.document.name)).toEqual(["Loss"]);
	});
});
