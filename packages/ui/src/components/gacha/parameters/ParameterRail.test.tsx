import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { GachaContext } from "../../../context/gacha/GachaContextProvider";
import { Gacha } from "../../../context/gacha/library/Gacha";
import { envelopeOfSealedCrimsonBlessingFixture } from "../../../fixtures/gacha/envelopes/EnvelopeOfSealedCrimsonBlessing";
import { envelopeOfTheAstralTideFixture } from "../../../fixtures/gacha/envelopes/EnvelopeOfTheAstralTide";
import { envelopeOfTheHeavyStrikeFixture } from "../../../fixtures/gacha/envelopes/EnvelopeOfTheHeavyStrike";
import { wishOfCrackedFateFixture } from "../../../fixtures/gacha/wishes/WishOfCrackedFate";
import { wishOfTheBlindMonkFixture } from "../../../fixtures/gacha/wishes/WishOfTheBlindMonk";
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

	it("compares a hovered wish against the current pull", () => {
		// ARRANGE
		const context = new Gacha();
		context.inventory.setEnvelope(envelopeOfTheAstralTideFixture);
		context.inventory.previewWish(0, wishOfTheBlindMonkFixture);

		// ACT
		const view = render(
			<GachaContext.Provider value={context}>
				<ParameterRail />
			</GachaContext.Provider>,
		);

		// ASSERT
		expect(view.container.textContent).toContain("With Wish of the Blind Monk");
		expect(
			screen.getByLabelText("Visibility: Blind (locked), was Moderate"),
		).toBeInTheDocument();
		expect(
			screen.getByLabelText("Rarity Luck: +2, was +1"),
		).toBeInTheDocument();
		expect(screen.getByLabelText("Reveals: 8")).toBeInTheDocument();
	});

	it("names the envelope a hovered envelope would replace", () => {
		// ARRANGE
		const context = new Gacha();
		context.inventory.setEnvelope(envelopeOfTheAstralTideFixture);
		context.inventory.previewEnvelope(envelopeOfTheHeavyStrikeFixture);

		// ACT
		const view = render(
			<GachaContext.Provider value={context}>
				<ParameterRail />
			</GachaContext.Provider>,
		);

		// ASSERT
		expect(view.container.textContent).toContain(
			"Envelope of the Heavy Strike replaces Envelope of the Astral Tide",
		);
		expect(screen.getByLabelText("Reveals: 6, was 8")).toBeInTheDocument();
	});

	it("shows a hovered envelope's values plainly before any envelope is picked", () => {
		// ARRANGE
		const context = new Gacha();
		context.inventory.previewEnvelope(envelopeOfTheAstralTideFixture);

		// ACT
		render(
			<GachaContext.Provider value={context}>
				<ParameterRail />
			</GachaContext.Provider>,
		);

		// ASSERT
		expect(screen.getByLabelText("Reveals: 8")).toBeInTheDocument();
	});
});
