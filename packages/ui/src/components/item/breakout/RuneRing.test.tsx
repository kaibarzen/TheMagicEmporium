import { describe, expect, it } from "bun:test";
import { render } from "@testing-library/react";
import { RuneRing } from "./RuneRing";

describe("RuneRing", () => {
	it("writes the eight trigram names in the HANZI style", () => {
		// ARRANGE & ACT
		const view = render(<RuneRing runes="HANZI" />);

		// ASSERT
		const characters = Array.from(
			view.container.querySelectorAll("[data-rune]"),
		).map((rune: Element): string | null => rune.getAttribute("data-rune"));
		expect(characters).toEqual([
			"乾",
			"巽",
			"坎",
			"艮",
			"坤",
			"震",
			"離",
			"兌",
		]);
	});

	it("draws the trigrams as lines without characters in the TRIGRAMS style", () => {
		// ARRANGE & ACT
		const view = render(<RuneRing runes="TRIGRAMS" />);

		// ASSERT
		expect(view.container.querySelectorAll("[data-rune]").length).toBe(0);
		expect(view.container.querySelectorAll("rect").length).toBeGreaterThan(0);
	});
});
