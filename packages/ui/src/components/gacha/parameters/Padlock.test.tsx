import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Padlock } from "./Padlock";

describe("Padlock", () => {
	it("is announced by its label", () => {
		// ARRANGE & ACT
		render(<Padlock open={true} strokeWidth={3} label="Unlocks" />);

		// ASSERT
		expect(screen.getByLabelText("Unlocks")).toBeInTheDocument();
	});

	it("stays silent without a label", () => {
		// ARRANGE & ACT
		const view = render(<Padlock open={false} strokeWidth={3} label={null} />);

		// ASSERT
		expect(
			view.container.querySelector("svg")?.getAttribute("aria-hidden"),
		).toBe("true");
	});
});
