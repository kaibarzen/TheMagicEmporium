import { describe, expect, it } from "bun:test";
import { render } from "@testing-library/react";
import { ParameterDetailsView } from "./ParameterDetailsView";
import { ParameterDetailKind } from "./parameter.types";

describe("ParameterDetailsView", () => {
	it("renders nothing without details", () => {
		// ARRANGE & ACT
		const view = render(
			<ParameterDetailsView details={{ kind: ParameterDetailKind.None }} />,
		);

		// ASSERT
		expect(view.container.textContent).toBe("");
	});

	it("lists every entry under its title", () => {
		// ARRANGE & ACT
		const view = render(
			<ParameterDetailsView
				details={{
					kind: ParameterDetailKind.List,
					title: "Equipment included",
					entries: ["Club", "Mace"],
				}}
			/>,
		);

		// ASSERT
		expect(view.container.textContent).toBe("Equipment includedClubMace");
	});
});
