import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { CardFooter } from "./CardFooter";

describe("CardFooter", () => {
	it("fills the seal with the rarity colour", () => {
		// ARRANGE & ACT
		const view = render(<CardFooter rarityColor="#ee7e3e" />);

		// ASSERT
		const seal = Array.from(view.container.querySelectorAll("path")).find(
			(path: SVGPathElement): boolean => path.style.fill === "#ee7e3e",
		);
		expect(seal).toBeDefined();
	});

	it("is hidden from assistive technology", () => {
		// ARRANGE & ACT
		render(<CardFooter rarityColor="#ee7e3e" />);

		// ASSERT
		expect(
			screen.getByTestId("card-footer").querySelector("svg"),
		).toHaveAttribute("aria-hidden", "true");
	});
});
