import { describe, expect, it } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { Glyph } from "./ParameterGlyph";
import { ParameterRow } from "./ParameterRow";
import { ChangeDirection, ParameterDetailKind } from "./parameter.types";

const noDetails = { kind: ParameterDetailKind.None } as const;

describe("ParameterRow", () => {
	it("renders the label and value", () => {
		// ARRANGE & ACT
		const view = render(
			<ParameterRow
				label="Reveals"
				value="8"
				glyph={Glyph.Reveal}
				locked={false}
				description="How many items are drawn."
				details={noDetails}
				comparing={false}
				change={null}
			/>,
		);

		// ASSERT
		expect(view.container.textContent).toContain("Reveals");
		expect(view.container.textContent).toContain("8");
	});

	it("shows a padlock when locked", () => {
		// ARRANGE & ACT
		render(
			<ParameterRow
				label="Visibility"
				value="Blind"
				glyph={Glyph.EyeClosed}
				locked={true}
				description="What you can see."
				details={noDetails}
				comparing={false}
				change={null}
			/>,
		);

		// ASSERT
		expect(screen.getByLabelText("Locked")).toBeInTheDocument();
	});

	it("shows no padlock while open", () => {
		// ARRANGE & ACT
		render(
			<ParameterRow
				label="Pulls"
				value="2"
				glyph={Glyph.Pull}
				locked={false}
				description="How many you keep."
				details={noDetails}
				comparing={false}
				change={null}
			/>,
		);

		// ASSERT
		expect(screen.queryByLabelText("Locked")).toBeNull();
	});

	it("keeps the explanation hidden until hovered", () => {
		// ARRANGE & ACT
		render(
			<ParameterRow
				label="Pulls"
				value="2"
				glyph={Glyph.Pull}
				locked={false}
				description="How many you keep."
				details={noDetails}
				comparing={false}
				change={null}
			/>,
		);

		// ASSERT
		expect(screen.queryByRole("tooltip")).toBeNull();
	});

	it("explains the parameter on hover", () => {
		// ARRANGE
		const view = render(
			<ParameterRow
				label="Pulls"
				value="2"
				glyph={Glyph.Pull}
				locked={false}
				description="How many you keep."
				details={noDetails}
				comparing={false}
				change={null}
			/>,
		);

		// ACT
		const row = view.container.firstElementChild;
		if (row) {
			fireEvent.mouseEnter(row);
		}

		// ASSERT
		expect(screen.getByRole("tooltip").textContent).toContain(
			"How many you keep.",
		);
	});

	it("explains the parameter when its gem receives keyboard focus", () => {
		// ARRANGE
		render(
			<ParameterRow
				label="Pulls"
				value="2"
				glyph={Glyph.Pull}
				locked={false}
				description="How many you keep."
				details={noDetails}
				comparing={false}
				change={null}
			/>,
		);

		// ACT
		fireEvent.focus(screen.getByLabelText("Pulls: 2"));

		// ASSERT
		expect(screen.getByRole("tooltip")).toBeInTheDocument();
	});

	it("strikes through the old value while previewing a change", () => {
		// ARRANGE & ACT
		const view = render(
			<ParameterRow
				label="Reveals"
				value="6"
				glyph={Glyph.Reveal}
				locked={false}
				description="How many items are drawn."
				details={noDetails}
				comparing={true}
				change={{ from: "8", direction: ChangeDirection.Worse }}
			/>,
		);

		// ASSERT
		expect(view.container.textContent).toContain("8→6");
		expect(screen.getByLabelText("Reveals: 6, was 8")).toBeInTheDocument();
	});

	it("keeps a single value when only the lock state changes", () => {
		// ARRANGE & ACT
		const view = render(
			<ParameterRow
				label="Visibility"
				value="Blind"
				glyph={Glyph.EyeClosed}
				locked={true}
				description="What you can see."
				details={noDetails}
				comparing={true}
				change={{ from: null, direction: ChangeDirection.Neutral }}
			/>,
		);

		// ASSERT
		expect(view.container.textContent).not.toContain("→");
		expect(
			screen.getByLabelText("Visibility: Blind (locked)"),
		).toBeInTheDocument();
	});
});
