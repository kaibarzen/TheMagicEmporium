import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { ParameterTooltip } from "./ParameterTooltip";
import { ParameterDetailKind } from "./parameter.types";

describe("ParameterTooltip", () => {
	it("explains the parameter and shows its value", () => {
		// ARRANGE & ACT
		render(
			<ParameterTooltip
				id="tooltip"
				label="Pulls"
				value="2"
				description="How many of the revealed items you get to keep."
				details={{ kind: ParameterDetailKind.None }}
				locked={false}
			/>,
		);

		// ASSERT
		const tooltip = screen.getByRole("tooltip");
		expect(tooltip.textContent).toContain("Pulls");
		expect(tooltip.textContent).toContain("2");
		expect(tooltip.textContent).toContain("you get to keep");
	});

	it("marks which visibility details are visible and hidden", () => {
		// ARRANGE & ACT
		render(
			<ParameterTooltip
				id="tooltip"
				label="Visibility"
				value="Low"
				description="What you can see of each item before you choose:"
				details={{
					kind: ParameterDetailKind.Checklist,
					entries: [
						{ text: "Image", included: true },
						{ text: "Rarity", included: false },
					],
				}}
				locked={false}
			/>,
		);

		// ASSERT
		expect(screen.getAllByLabelText("Visible")).toHaveLength(1);
		expect(screen.getAllByLabelText("Hidden")).toHaveLength(1);
	});

	it("lists every included equipment type", () => {
		// ARRANGE & ACT
		render(
			<ParameterTooltip
				id="tooltip"
				label="Equipment"
				value="2 types"
				description="Which kinds of equipment can be drawn."
				details={{
					kind: ParameterDetailKind.List,
					title: "Included",
					entries: ["Ring", "Amulet"],
				}}
				locked={false}
			/>,
		);

		// ASSERT
		expect(
			screen.getAllByRole("listitem").map((item) => item.textContent),
		).toEqual(["Ring", "Amulet"]);
	});

	it("explains the lock when locked", () => {
		// ARRANGE & ACT
		render(
			<ParameterTooltip
				id="tooltip"
				label="Reveals"
				value="1"
				description="How many items are drawn."
				details={{ kind: ParameterDetailKind.None }}
				locked={true}
			/>,
		);

		// ASSERT
		expect(screen.getByRole("tooltip").textContent).toContain(
			"Other wishes can't change this value",
		);
	});
});
