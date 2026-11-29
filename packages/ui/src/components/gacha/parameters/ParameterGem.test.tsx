import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { ParameterGem } from "./ParameterGem";
import { Glyph } from "./ParameterGlyph";

describe("ParameterGem", () => {
	it("carries a padlock when locked", () => {
		// ARRANGE & ACT
		render(
			<ParameterGem
				glyph={Glyph.EyeClosed}
				locked={true}
				unlocks={false}
				highlighted={false}
			/>,
		);

		// ASSERT
		expect(screen.getByLabelText("Locked")).toBeInTheDocument();
	});

	it("carries no padlock while open", () => {
		// ARRANGE & ACT
		render(
			<ParameterGem
				glyph={Glyph.Reveal}
				locked={false}
				unlocks={false}
				highlighted={false}
			/>,
		);

		// ASSERT
		expect(screen.queryByLabelText("Locked")).toBeNull();
	});

	it("carries an open padlock when it breaks locks", () => {
		// ARRANGE & ACT
		render(
			<ParameterGem
				glyph={Glyph.EyeClosed}
				locked={true}
				unlocks={true}
				highlighted={false}
			/>,
		);

		// ASSERT
		expect(screen.getByLabelText("Unlocks")).toBeInTheDocument();
		expect(screen.getByLabelText("Locked")).toBeInTheDocument();
	});
});
