import { describe, expect, it } from "bun:test";
import {
	type AllOperations,
	ArrayOperation,
	Field,
	LockOperation,
	NumberOperation,
} from "@tme/shared/src/types/GachaItem5e";
import { MAX_WISH_SLOTS, PullProcess } from "./PullProcess";

const setWishes = (value: number): AllOperations => {
	return { field: Field.WishAmount, op: NumberOperation.Set, value };
};

const addWishes = (value: number): AllOperations => {
	return { field: Field.WishAmount, op: NumberOperation.Add, value };
};

const addReveals = (value: number): AllOperations => {
	return { field: Field.RevealAmount, op: NumberOperation.Add, value };
};

describe("PullProcess", () => {
	it("defaults visibility level to 1 and other numbers to 0", () => {
		// ARRANGE
		const process = new PullProcess();

		// ACT & ASSERT
		expect(process.visibilityLevel.getValue()).toBe(1);
		expect(process.rarityLuck.getValue()).toBe(0);
		expect(process.revealAmount.getValue()).toBe(0);
	});

	it("routes each operation to the matching field input", () => {
		// ARRANGE
		const process = new PullProcess();

		// ACT
		process.applyOperation({
			field: Field.RarityLuck,
			op: NumberOperation.Set,
			value: 3,
		});
		process.applyOperation({
			field: Field.RevealAmount,
			op: NumberOperation.Set,
			value: 5,
		});
		process.applyOperation({
			field: Field.PickAmount,
			op: NumberOperation.Set,
			value: 2,
		});

		// ASSERT
		expect(process.rarityLuck.getValue()).toBe(3);
		expect(process.revealAmount.getValue()).toBe(5);
		expect(process.pickAmount.getValue()).toBe(2);
		// Untouched fields keep their values.
		expect(process.floatLuck.getValue()).toBe(0);
	});

	it("routes array operations to the equipment whitelist", () => {
		// ARRANGE
		const process = new PullProcess();

		// ACT
		process.applyOperation({
			field: Field.EquipmentWhitelist,
			op: ArrayOperation.Set,
			value: [],
		});

		// ASSERT
		expect(process.equipmentWhitelist.getValue()).toHaveLength(0);
	});

	it("is not possible with default (zero) reveal and pick amounts", () => {
		// ARRANGE
		const process = new PullProcess();

		// ACT
		const possible = process.isPossible();

		// ASSERT
		expect(possible).toBe(false);
	});

	it("is possible once reveal and pick amounts are positive", () => {
		// ARRANGE
		const process = new PullProcess();
		process.applyOperation({
			field: Field.RevealAmount,
			op: NumberOperation.Set,
			value: 3,
		});
		process.applyOperation({
			field: Field.PickAmount,
			op: NumberOperation.Set,
			value: 1,
		});

		// ACT
		const possible = process.isPossible();

		// ASSERT
		expect(possible).toBe(true);
	});

	it("is not possible when the equipment whitelist is empty", () => {
		// ARRANGE
		const process = new PullProcess();
		process.applyOperation({
			field: Field.RevealAmount,
			op: NumberOperation.Set,
			value: 3,
		});
		process.applyOperation({
			field: Field.PickAmount,
			op: NumberOperation.Set,
			value: 1,
		});
		process.applyOperation({
			field: Field.EquipmentWhitelist,
			op: ArrayOperation.Set,
			value: [],
		});

		// ACT
		const possible = process.isPossible();

		// ASSERT
		expect(possible).toBe(false);
	});

	it("opens no wish slots by default", () => {
		// ARRANGE
		const process = new PullProcess();

		// ACT
		const slots = process.getWishSlots();

		// ASSERT
		expect(slots).toBe(0);
	});

	it("has no effect past the maximum number of wish slots", () => {
		// ARRANGE
		const process = new PullProcess();

		// ACT
		process.applyOperation(addWishes(MAX_WISH_SLOTS + 3));

		// ASSERT
		expect(process.wishAmount.getValue()).toBe(MAX_WISH_SLOTS + 3);
		expect(process.getWishSlots()).toBe(MAX_WISH_SLOTS);
	});

	it("counts only whole, non-negative wish slots", () => {
		// ARRANGE
		const fractional = PullProcess.fromOperations([setWishes(2.7)]);
		const negative = PullProcess.fromOperations([setWishes(-2)]);

		// ACT & ASSERT
		expect(fractional.getWishSlots()).toBe(2);
		expect(negative.getWishSlots()).toBe(0);
	});

	it("keeps a locked wish amount", () => {
		// ARRANGE
		const process = PullProcess.fromOperations([
			setWishes(1),
			{ field: Field.WishAmount, op: LockOperation.Lock },
		]);

		// ACT
		process.applyOperation(addWishes(2));

		// ASSERT
		expect(process.getWishSlots()).toBe(1);
		expect(process.wishAmount.isLocked()).toBe(true);
	});

	it("ignores wishes in slots the envelope doesn't open", () => {
		// ARRANGE
		const envelope = [setWishes(1)];

		// ACT
		const process = PullProcess.fromSlots(envelope, [
			[addReveals(1)],
			[addReveals(10)],
		]);

		// ASSERT
		expect(process.revealAmount.getValue()).toBe(1);
	});

	it("lets a wish open the slots after its own", () => {
		// ARRANGE
		const envelope = [setWishes(1)];

		// ACT
		const process = PullProcess.fromSlots(envelope, [
			[addWishes(1)],
			[addReveals(2)],
		]);

		// ASSERT
		expect(process.getWishSlots()).toBe(2);
		expect(process.revealAmount.getValue()).toBe(2);
	});

	it("keeps a wish that closes its own slot", () => {
		// ARRANGE
		const envelope = [setWishes(2)];

		// ACT
		const process = PullProcess.fromSlots(envelope, [
			[addReveals(1)],
			[addWishes(-2), addReveals(3)],
		]);

		// ASSERT
		expect(process.getWishSlots()).toBe(0);
		expect(process.revealAmount.getValue()).toBe(4);
	});
});
