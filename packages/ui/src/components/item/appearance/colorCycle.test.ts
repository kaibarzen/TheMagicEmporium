import { describe, expect, it } from "bun:test";
import type { ColorCycle } from "@tme/shared/src/types/itemAppearance";
import { cycleAccent, cycleMetal } from "./colorCycle";

describe("colorCycle", () => {
	it("mixes every colour of the cycle into the accent", () => {
		// ARRANGE & ACT
		const accent = cycleAccent(["#ffd166", "#f77f00", "#9d0208"]);

		// ASSERT
		expect(accent).toContain("#ffd166");
		expect(accent).toContain("#f77f00");
		expect(accent).toContain("#9d0208");
	});

	it("blends the last colour back into the first", () => {
		// ARRANGE & ACT
		const accent = cycleAccent(["#ff0000", "#00ff00"]);

		// ASSERT
		expect(
			accent.startsWith(
				"color-mix(in oklch, color-mix(in oklch, #ff0000, #00ff00",
			),
		).toBe(true);
		expect(accent).toContain(", #ff0000 calc(");
	});

	it("changes the metal in step with the accent", () => {
		// ARRANGE
		const cycle: ColorCycle = ["#ff0000", "#00ff00"];

		// ACT
		const metal = cycleMetal(cycle);

		// ASSERT
		expect(metal).toBe(
			`color-mix(in oklch, ${cycleAccent(cycle)}, #8b8b8b 30%)`,
		);
	});

	it("tempers the metal toward grey", () => {
		// ARRANGE & ACT
		const metal = cycleMetal(["#ff0000", "#00ff00"]);

		// ASSERT
		expect(metal.startsWith("color-mix(in oklch, ")).toBe(true);
		expect(metal.endsWith("#8b8b8b 30%)")).toBe(true);
	});
});
