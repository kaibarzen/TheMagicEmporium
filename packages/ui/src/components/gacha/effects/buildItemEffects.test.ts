import { describe, expect, it } from "bun:test";
import { namespace } from "@tme/shared/src/namespaceConfig";
import {
	Field,
	type GachaItem5e,
	GachaItemType,
	LockOperation,
	type WishFlag,
} from "@tme/shared/src/types/GachaItem5e";
import { envelopeOfHighBlessingFixture } from "../../../fixtures/gacha/envelopes/EnvelopeOfHighBlessing";
import { envelopeOfSealedCrimsonBlessingFixture } from "../../../fixtures/gacha/envelopes/EnvelopeOfSealedCrimsonBlessing";
import { envelopeOfTheHeavyStrikeFixture } from "../../../fixtures/gacha/envelopes/EnvelopeOfTheHeavyStrike";
import { wishOfCertaintyFixture } from "../../../fixtures/gacha/wishes/WishOfCertainty";
import { wishOfGreedFixture } from "../../../fixtures/gacha/wishes/WishOfGreed";
import { wishOfTheBlindMonkFixture } from "../../../fixtures/gacha/wishes/WishOfTheBlindMonk";
import { Glyph } from "../parameters/ParameterGlyph";
import { ParameterDetailKind } from "../parameters/parameter.types";
import { buildItemEffects } from "./buildItemEffects";

describe("buildItemEffects", () => {
	it("lists what an envelope sets, in rail order", () => {
		// ARRANGE & ACT
		const result = buildItemEffects(envelopeOfTheHeavyStrikeFixture);

		// ASSERT
		expect(result.title).toBe("Your draw");
		expect(
			result.effects.map((effect) => [effect.label, effect.value]),
		).toEqual([
			["Wishes", "1"],
			["Reveals", "6"],
			["Pulls", "1"],
			["Visibility", "Moderate"],
			["Equipment", "9 types"],
		]);
	});

	it("lists the wish change first", () => {
		// ARRANGE & ACT
		const result = buildItemEffects(wishOfGreedFixture);

		// ASSERT
		expect(result.effects.map((effect) => effect.label)).toEqual([
			"Wishes",
			"Pulls",
			"Rarity Luck",
		]);
	});

	it("names every equipment type an envelope allows", () => {
		// ARRANGE & ACT
		const equipment = buildItemEffects(
			envelopeOfTheHeavyStrikeFixture,
		).effects.find((effect) => effect.label === "Equipment");

		// ASSERT
		expect(equipment?.details).toEqual({
			kind: ParameterDetailKind.List,
			title: "Equipment included",
			entries: [
				"Club",
				"Greatclub",
				"Light Hammer",
				"Mace",
				"Quarterstaff",
				"Sling",
				"Flail",
				"Maul",
				"Warhammer",
			],
		});
	});

	it("signs relative changes and marks losses as worse", () => {
		// ARRANGE & ACT
		const result = buildItemEffects(wishOfCertaintyFixture);

		// ASSERT
		expect(result.title).toBe("Changes");
		expect(
			result.effects.map((effect) => [effect.value, effect.worse]),
		).toEqual([
			["−2", true],
			["+1", false],
		]);
	});

	it("shows an envelope's added luck as a change", () => {
		// ARRANGE & ACT
		const luck = buildItemEffects(envelopeOfHighBlessingFixture).effects.find(
			(effect) => effect.label === "Rarity Luck",
		);

		// ASSERT
		expect(luck?.value).toBe("+2");
	});

	it("closes the eye and marks the lock when a wish forces blindness", () => {
		// ARRANGE & ACT
		const visibility = buildItemEffects(wishOfTheBlindMonkFixture).effects.find(
			(effect) => effect.label === "Visibility",
		);

		// ASSERT
		expect(visibility?.value).toBe("Blind");
		expect(visibility?.glyph).toBe(Glyph.EyeClosed);
		expect(visibility?.locked).toBe(true);
		expect(visibility?.unlocks).toBe(true);
	});

	it("explains the locks a wish breaks and sets", () => {
		// ARRANGE & ACT
		const result = buildItemEffects(wishOfTheBlindMonkFixture);

		// ASSERT
		expect(result.notes).toEqual([
			{ text: "Overrides any lock on Visibility.", unlocks: true },
			{
				text: "Locks Visibility. Other wishes can't change it.",
				unlocks: false,
			},
		]);
	});

	it("tells that wishes can't change what an envelope locks", () => {
		// ARRANGE & ACT
		const result = buildItemEffects(envelopeOfSealedCrimsonBlessingFixture);

		// ASSERT
		expect(result.notes).toEqual([
			{ text: "Locks Visibility. Wishes can't change it.", unlocks: false },
		]);
	});

	it("gives a parameter that is only unlocked its own row", () => {
		// ARRANGE
		const item = {
			...wishOfTheBlindMonkFixture,
			flags: {
				[namespace.gacha.id]: {
					type: GachaItemType.Wish,
					id: "unlock-only",
					operations: [{ field: Field.PickAmount, op: LockOperation.Unlock }],
				},
			},
		} satisfies GachaItem5e<WishFlag>;

		// ACT
		const result = buildItemEffects(item);

		// ASSERT
		expect(result.effects).toHaveLength(1);
		expect(result.effects[0].value).toBe("Unlocked");
		expect(result.effects[0].unlocks).toBe(true);
		expect(result.effects[0].locked).toBe(false);
	});

	it("leaves unlocking off parameters the item only changes", () => {
		// ARRANGE & ACT
		const luck = buildItemEffects(wishOfTheBlindMonkFixture).effects.find(
			(effect) => effect.label === "Rarity Luck",
		);

		// ASSERT
		expect(luck?.unlocks).toBe(false);
		expect(luck?.locked).toBe(false);
	});
});
