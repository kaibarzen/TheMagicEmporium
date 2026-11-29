import { describe, expect, it } from "bun:test";
import { render } from "@testing-library/react";
import { Sparkles } from "./Sparkles";

describe("Sparkles", () => {
	it("renders one sparkle svg per requested amount", () => {
		// ARRANGE & ACT
		const view = render(<Sparkles amount={5} style="MAGIC" />);

		// ASSERT
		expect(view.container.querySelectorAll("svg")).toHaveLength(5);
	});

	it("renders nothing visible when amount is zero", () => {
		// ARRANGE & ACT
		const view = render(<Sparkles amount={0} style="MAGIC" />);

		// ASSERT
		expect(view.container.querySelectorAll("svg")).toHaveLength(0);
	});

	it("colours ACCENT sparkles with the card's accent", () => {
		// ARRANGE & ACT
		const view = render(<Sparkles amount={8} style="ACCENT" />);

		// ASSERT
		const fills = Array.from(view.container.querySelectorAll("path")).map(
			(path) => path.style.fill,
		);
		expect(fills.length).toBe(8);
		expect(fills.every((fill) => fill.includes("--rarity-color"))).toBe(true);
	});
});
