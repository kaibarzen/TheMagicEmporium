import { describe, expect, it } from "bun:test";
import { Equipment } from "@tme/library/src/item/equipment/equipment.types";
import {
	ArrayOperation,
	Field,
	LockOperation,
	NumberOperation,
} from "@tme/shared/src/types/GachaItem5e";
import type { VisibilityLevel } from "../../../context/gacha/library/Gacha";
import { PullProcess } from "../../../context/gacha/library/PullProcess";
import {
	buildParameterRows,
	formatLuck,
	type ParameterRowModel,
} from "./buildParameterRows";
import { Glyph } from "./ParameterGlyph";
import { ParameterDetailKind } from "./parameter.types";

const findRow = (
	process: PullProcess,
	id: string,
	visibility: VisibilityLevel = 1,
): ParameterRowModel => {
	const row = buildParameterRows(process, visibility).find((r) => r.id === id);
	if (!row) {
		throw new Error(`Missing row ${id}`);
	}
	return row;
};

describe("formatLuck", () => {
	it("prefixes positive and zero luck with a plus", () => {
		// ARRANGE & ACT
		const results = [formatLuck(1), formatLuck(0)];

		// ASSERT
		expect(results).toEqual(["+1", "+0"]);
	});

	it("uses a typographic minus for negative luck", () => {
		// ARRANGE & ACT
		const result = formatLuck(-0.5);

		// ASSERT
		expect(result).toBe("−0.5");
	});

	it("rounds to two decimals", () => {
		// ARRANGE & ACT
		const result = formatLuck(0.888);

		// ASSERT
		expect(result).toBe("+0.89");
	});

	it("does not show a negative zero", () => {
		// ARRANGE & ACT
		const result = formatLuck(-0.001);

		// ASSERT
		expect(result).toBe("+0");
	});
});

describe("buildParameterRows", () => {
	it("lists the six parameters in rail order", () => {
		// ARRANGE
		const process = new PullProcess();

		// ACT
		const ids = buildParameterRows(process, 1).map((row) => row.id);

		// ASSERT
		expect(ids).toEqual([
			"reveals",
			"pulls",
			"visibility",
			"rarityLuck",
			"modifierLuck",
			"equipment",
		]);
	});

	it("shows reveal and pull amounts", () => {
		// ARRANGE
		const process = new PullProcess();
		process.applyOperation({
			field: Field.RevealAmount,
			op: NumberOperation.Set,
			value: 6,
		});
		process.applyOperation({
			field: Field.PickAmount,
			op: NumberOperation.Set,
			value: 2,
		});

		// ACT
		const reveals = findRow(process, "reveals");
		const pulls = findRow(process, "pulls");

		// ASSERT
		expect(reveals.value).toBe("6");
		expect(pulls.value).toBe("2");
	});

	it("marks a parameter as locked once its field is locked", () => {
		// ARRANGE
		const process = new PullProcess();
		process.applyOperation({ field: Field.PickAmount, op: LockOperation.Lock });

		// ACT
		const pulls = findRow(process, "pulls");
		const reveals = findRow(process, "reveals");

		// ASSERT
		expect(pulls.locked).toBe(true);
		expect(reveals.locked).toBe(false);
	});

	it("names the visibility level and closes the eye when blind", () => {
		// ARRANGE
		const process = new PullProcess();

		// ACT
		const blind = findRow(process, "visibility", 0);
		const perfect = findRow(process, "visibility", 4);

		// ASSERT
		expect(blind.value).toBe("Blind");
		expect(blind.glyph).toBe(Glyph.EyeClosed);
		expect(perfect.value).toBe("Perfect");
		expect(perfect.glyph).toBe(Glyph.EyeOpen);
	});

	it("shows all equipment while unrestricted", () => {
		// ARRANGE
		const process = new PullProcess();

		// ACT
		const equipment = findRow(process, "equipment");

		// ASSERT
		expect(equipment.value).toBe("All");
	});

	it("counts the allowed equipment types once restricted", () => {
		// ARRANGE
		const process = new PullProcess();
		process.applyOperation({
			field: Field.EquipmentWhitelist,
			op: ArrayOperation.Set,
			value: [Equipment.Ring, Equipment.Amulet],
		});

		// ACT
		const equipment = findRow(process, "equipment");

		// ASSERT
		expect(equipment.value).toBe("2 types");
	});

	it("lists what is visible and hidden at the current visibility", () => {
		// ARRANGE
		const process = new PullProcess();

		// ACT
		const visibility = findRow(process, "visibility", 2);

		// ASSERT
		expect(visibility.details).toEqual({
			kind: ParameterDetailKind.Checklist,
			entries: [
				{ text: "Image", included: true },
				{ text: "Name and type", included: true },
				{ text: "Rarity", included: false },
				{ text: "Modifiers", included: false },
			],
		});
	});

	it("names every included equipment type once restricted", () => {
		// ARRANGE
		const process = new PullProcess();
		process.applyOperation({
			field: Field.EquipmentWhitelist,
			op: ArrayOperation.Set,
			value: [Equipment.Amulet, Equipment.LightHammer],
		});

		// ACT
		const equipment = findRow(process, "equipment");

		// ASSERT
		expect(equipment.details).toEqual({
			kind: ParameterDetailKind.List,
			title: "Included",
			entries: ["Amulet", "Light Hammer"],
		});
	});

	it("states that every equipment type is included while unrestricted", () => {
		// ARRANGE
		const process = new PullProcess();

		// ACT
		const equipment = findRow(process, "equipment");

		// ASSERT
		expect(equipment.details).toEqual({
			kind: ParameterDetailKind.Text,
			title: "Included",
			text: "Every type of equipment.",
		});
	});

	it("explains how luck works without a worked example", () => {
		// ARRANGE
		const process = new PullProcess();
		process.applyOperation({
			field: Field.RarityLuck,
			op: NumberOperation.Set,
			value: 2,
		});

		// ACT
		const rarityLuck = findRow(process, "rarityLuck");

		// ASSERT
		expect(rarityLuck.description).toBe("Makes rarer items more likely.");
		expect(rarityLuck.details.kind).toBe(ParameterDetailKind.Text);
	});
});
