import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { GachaContext } from "../../../context/gacha/GachaContextProvider";
import { Gacha } from "../../../context/gacha/library/Gacha";
import { envelopeOfSealedCrimsonBlessingFixture } from "../../../fixtures/gacha/envelopes/EnvelopeOfSealedCrimsonBlessing";
import { envelopeOfTheAstralTideFixture } from "../../../fixtures/gacha/envelopes/EnvelopeOfTheAstralTide";
import { wishOfCrackedFateFixture } from "../../../fixtures/gacha/wishes/WishOfCrackedFate";
import { ParameterRail } from "./ParameterRail";

describe("ParameterRail", () => {
	it("stays hidden until an envelope is selected", () => {
		// ARRANGE
		const context = new Gacha();

		// ACT
		const view = render(
			<GachaContext.Provider value={context}>
				<ParameterRail />
			</GachaContext.Provider>,
		);

		// ASSERT
		expect(view.container.textContent).toBe("");
	});

	it("shows the envelope's reveals and pulls", () => {
		// ARRANGE
		const context = new Gacha();
		context.inventory.setEnvelope(envelopeOfTheAstralTideFixture);

		// ACT
		render(
			<GachaContext.Provider value={context}>
				<ParameterRail />
			</GachaContext.Provider>,
		);

		// ASSERT
		expect(screen.getByLabelText("Reveals: 8")).toBeInTheDocument();
		expect(screen.getByLabelText("Pulls: 3")).toBeInTheDocument();
	});

	it("marks visibility as locked by a sealed envelope", () => {
		// ARRANGE
		const context = new Gacha();
		context.inventory.setEnvelope(envelopeOfSealedCrimsonBlessingFixture);

		// ACT
		render(
			<GachaContext.Provider value={context}>
				<ParameterRail />
			</GachaContext.Provider>,
		);

		// ASSERT
		expect(
			screen.getByLabelText("Visibility: Blind (locked)"),
		).toBeInTheDocument();
	});

	it("marks reveals and pulls as locked by a wish", () => {
		// ARRANGE
		const context = new Gacha();
		context.inventory.setEnvelope(envelopeOfTheAstralTideFixture);
		context.inventory.setWish(0, wishOfCrackedFateFixture);

		// ACT
		render(
			<GachaContext.Provider value={context}>
				<ParameterRail />
			</GachaContext.Provider>,
		);

		// ASSERT
		expect(screen.getByLabelText("Reveals: 1 (locked)")).toBeInTheDocument();
		expect(screen.getByLabelText("Pulls: 1 (locked)")).toBeInTheDocument();
	});
});
