import { describe, expect, it } from "bun:test";
import { DEFAULT_NAME_PATTERN, formatItemName } from "./itemName";

describe("formatItemName", () => {
	it("fills every placeholder of the pattern", () => {
		// ARRANGE
		const values = { rarity: "Rare", adjective: "Sturdy", base: "Longsword" };

		// ACT
		const name = formatItemName("{rarity} {adjective} {base} of Frost", values);

		// ASSERT
		expect(name).toBe("Rare Sturdy Longsword of Frost");
	});

	it("leaves no double spaces when the adjective is empty", () => {
		// ARRANGE
		const values = { rarity: "Common", adjective: "", base: "Ring" };

		// ACT
		const name = formatItemName(DEFAULT_NAME_PATTERN, values);

		// ASSERT
		expect(name).toBe("Common Ring");
	});
});
