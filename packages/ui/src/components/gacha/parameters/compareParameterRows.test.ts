import { describe, expect, it } from "bun:test";
import { Equipment } from "@tme/library/src/item/equipment/equipment.types";
import {
	ArrayOperation,
	Field,
	LockOperation,
	NumberOperation,
} from "@tme/shared/src/types/GachaItem5e";
import { PullProcess } from "../../../context/gacha/library/PullProcess";
import { buildParameterRows } from "./buildParameterRows";
import {
	type ComparedParameterRow,
	compareParameterRows,
} from "./compareParameterRows";
import { ChangeDirection } from "./parameter.types";

const findRow = (
	rows: ComparedParameterRow[],
	id: string,
): ComparedParameterRow => {
	const row = rows.find((compared) => compared.row.id === id);
	if (!row) {
		throw new Error(`Missing row ${id}`);
	}
	return row;
};

describe("compareParameterRows", () => {
	it("reports no change for parameters that stay the same", () => {
		// ARRANGE
		const current = buildParameterRows(new PullProcess(), 1);
		const next = buildParameterRows(new PullProcess(), 1);

		// ACT
		const compared = compareParameterRows(current, next);

		// ASSERT
		expect(compared.every((row) => row.change === null)).toBe(true);
	});

	it("marks fewer reveals as worse and keeps the old value", () => {
		// ARRANGE
		const current = buildParameterRows(
			PullProcess.fromOperations([
				{ field: Field.RevealAmount, op: NumberOperation.Set, value: 8 },
			]),
			1,
		);
		const next = buildParameterRows(
			PullProcess.fromOperations([
				{ field: Field.RevealAmount, op: NumberOperation.Set, value: 6 },
			]),
			1,
		);

		// ACT
		const reveals = findRow(compareParameterRows(current, next), "reveals");

		// ASSERT
		expect(reveals.row.value).toBe("6");
		expect(reveals.change).toEqual({
			from: "8",
			direction: ChangeDirection.Worse,
		});
	});

	it("marks more rarity luck as better", () => {
		// ARRANGE
		const current = buildParameterRows(new PullProcess(), 1);
		const next = buildParameterRows(
			PullProcess.fromOperations([
				{ field: Field.RarityLuck, op: NumberOperation.Add, value: 1 },
			]),
			1,
		);

		// ACT
		const luck = findRow(compareParameterRows(current, next), "rarityLuck");

		// ASSERT
		expect(luck.change?.direction).toBe(ChangeDirection.Better);
	});

	it("reports a lock without repeating an unchanged value", () => {
		// ARRANGE
		const current = buildParameterRows(new PullProcess(), 1);
		const next = buildParameterRows(
			PullProcess.fromOperations([
				{ field: Field.PickAmount, op: LockOperation.Lock },
			]),
			1,
		);

		// ACT
		const pulls = findRow(compareParameterRows(current, next), "pulls");

		// ASSERT
		expect(pulls.row.locked).toBe(true);
		expect(pulls.change).toEqual({
			from: null,
			direction: ChangeDirection.Neutral,
		});
	});

	it("treats a narrower equipment list as neither better nor worse", () => {
		// ARRANGE
		const current = buildParameterRows(new PullProcess(), 1);
		const next = buildParameterRows(
			PullProcess.fromOperations([
				{
					field: Field.EquipmentWhitelist,
					op: ArrayOperation.Set,
					value: [Equipment.Ring],
				},
			]),
			1,
		);

		// ACT
		const equipment = findRow(compareParameterRows(current, next), "equipment");

		// ASSERT
		expect(equipment.change).toEqual({
			from: "All",
			direction: ChangeDirection.Neutral,
		});
	});
});
