import { describe, expect, it } from "bun:test";
import { namespace } from "@tme/shared/src/namespaceConfig";
import {
	type AllOperations,
	type EnvelopeFlag,
	Field,
	type GachaItem5e,
	NumberOperation,
} from "@tme/shared/src/types/GachaItem5e";
import { envelopeOfTheAstralTideFixture } from "../../../fixtures/gacha/envelopes/EnvelopeOfTheAstralTide";
import { wishOfTheBlindMonkFixture } from "../../../fixtures/gacha/wishes/WishOfTheBlindMonk";
import { Gacha } from "./Gacha";
import { MAX_WISH_SLOTS } from "./PullProcess";

const withOperations = (
	envelope: GachaItem5e<EnvelopeFlag>,
	operations: AllOperations[],
): GachaItem5e<EnvelopeFlag> => {
	const flag = envelope.flags[namespace.gacha.id];
	return {
		...envelope,
		flags: {
			[namespace.gacha.id]: {
				...flag,
				operations: [...flag.operations, ...operations],
			},
		},
	};
};

const setLuck = (gacha: Gacha, rarity: number, float: number): void => {
	gacha.pullProcess.applyOperation({
		field: Field.RarityLuck,
		op: NumberOperation.Set,
		value: rarity,
	});
	gacha.pullProcess.applyOperation({
		field: Field.FloatLuck,
		op: NumberOperation.Set,
		value: float,
	});
};

describe("Gacha", () => {
	it("reports zero luck by default", () => {
		// ARRANGE
		const gacha = new Gacha();

		// ACT
		const luck = gacha.getLuck();

		// ASSERT
		expect(luck).toBe(0);
	});

	it("scales combined luck by 0.25", () => {
		// ARRANGE
		const gacha = new Gacha();
		setLuck(gacha, 1, 1);

		// ACT
		const luck = gacha.getLuck();

		// ASSERT
		expect(luck).toBeCloseTo(0.5);
	});

	it("clamps luck to the range [-1, 1]", () => {
		// ARRANGE
		const gacha = new Gacha();

		// ACT & ASSERT
		setLuck(gacha, 100, 100);
		expect(gacha.getLuck()).toBe(1);
		setLuck(gacha, -100, -100);
		expect(gacha.getLuck()).toBe(-1);
	});

	it("returns full visibility (4) when no envelope is selected", () => {
		// ARRANGE
		const gacha = new Gacha();

		// ACT
		const visibility = gacha.getVisibility();

		// ASSERT
		expect(visibility).toBe(4);
	});

	it("returns a clamped visibility level once an envelope is selected", () => {
		// ARRANGE
		const gacha = new Gacha();
		gacha.inventory.setEnvelope(gacha.inventory.getActorEnvelopes()[0]);

		// ACT
		const visibility = gacha.getVisibility();

		// ASSERT
		expect(visibility).toBeGreaterThanOrEqual(0);
		expect(visibility).toBeLessThanOrEqual(4);
	});

	it("toggles isOpen via setOpen and setClosed", () => {
		// ARRANGE
		const gacha = new Gacha();

		// ACT & ASSERT
		gacha.setClosed();
		expect(gacha.isOpen).toBe(false);
		gacha.setOpen();
		expect(gacha.isOpen).toBe(true);
	});

	it("rebuilds the pull process from selected inventory operations", () => {
		// ARRANGE
		const gacha = new Gacha();
		const before = gacha.pullProcess;

		// ACT
		gacha.onInputUpdate();

		// ASSERT
		// onInputUpdate always produces a fresh PullProcess instance.
		expect(gacha.pullProcess).not.toBe(before);
	});

	it("has no preview while nothing is hovered", () => {
		// ARRANGE
		const gacha = new Gacha();

		// ACT
		const preview = gacha.getPreview();

		// ASSERT
		expect(preview).toBeNull();
	});

	it("resolves the pull a hovered wish would produce without changing the current one", () => {
		// ARRANGE
		const gacha = new Gacha();
		gacha.inventory.setEnvelope(envelopeOfTheAstralTideFixture);
		gacha.inventory.previewWish(0, wishOfTheBlindMonkFixture);

		// ACT
		const preview = gacha.getPreview();

		// ASSERT
		expect(preview?.visibility).toBe(0);
		expect(preview?.process.visibilityLevel.isLocked()).toBe(true);
		expect(preview?.process.rarityLuck.getValue()).toBe(2);
		expect(gacha.getVisibility()).toBe(2);
		expect(gacha.pullProcess.rarityLuck.getValue()).toBe(1);
	});

	it("clears wishes from slots a new envelope closes", () => {
		// ARRANGE
		const gacha = new Gacha();
		gacha.inventory.setEnvelope(envelopeOfTheAstralTideFixture);
		gacha.inventory.setWish(MAX_WISH_SLOTS - 1, wishOfTheBlindMonkFixture);
		const envelope = withOperations(envelopeOfTheAstralTideFixture, [
			{ field: Field.WishAmount, op: NumberOperation.Set, value: 2 },
		]);

		// ACT
		gacha.inventory.setEnvelope(envelope);

		// ASSERT
		expect(gacha.inventory.getWish(MAX_WISH_SLOTS - 1)).toBeNull();
		expect(gacha.isWishSlotOpen(1)).toBe(true);
		expect(gacha.isWishSlotOpen(2)).toBe(false);
	});

	it("closes every wish slot without an envelope", () => {
		// ARRANGE
		const gacha = new Gacha();

		// ACT
		const open = gacha.isWishSlotOpen(0);

		// ASSERT
		expect(open).toBe(false);
	});
});
