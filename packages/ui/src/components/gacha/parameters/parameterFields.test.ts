import { describe, expect, it } from "bun:test";
import { formatEquipmentCount, formatLuck } from "./parameterFields";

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

describe("formatEquipmentCount", () => {
	it("says All when every type is allowed", () => {
		// ARRANGE & ACT
		const result = formatEquipmentCount(40, 40);

		// ASSERT
		expect(result).toBe("All");
	});

	it("uses the singular for a single type", () => {
		// ARRANGE & ACT
		const result = formatEquipmentCount(1, 40);

		// ASSERT
		expect(result).toBe("1 type");
	});

	it("counts several types", () => {
		// ARRANGE & ACT
		const result = formatEquipmentCount(9, 40);

		// ASSERT
		expect(result).toBe("9 types");
	});
});
