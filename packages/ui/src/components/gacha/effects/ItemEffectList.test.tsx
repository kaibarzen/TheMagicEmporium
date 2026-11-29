import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { envelopeOfTheHeavyStrikeFixture } from "../../../fixtures/gacha/envelopes/EnvelopeOfTheHeavyStrike";
import { wishOfTheBlindMonkFixture } from "../../../fixtures/gacha/wishes/WishOfTheBlindMonk";
import { buildItemEffects } from "./buildItemEffects";
import { ItemEffectList } from "./ItemEffectList";

describe("ItemEffectList", () => {
	it("lists each effect with its value", () => {
		// ARRANGE & ACT
		const view = render(
			<ItemEffectList
				effects={buildItemEffects(envelopeOfTheHeavyStrikeFixture)}
			/>,
		);

		// ASSERT
		expect(view.container.textContent).toContain("Your draw");
		expect(view.container.textContent).toContain("Reveals6");
		expect(view.container.textContent).toContain("Equipment9 types");
	});

	it("names the allowed equipment", () => {
		// ARRANGE & ACT
		render(
			<ItemEffectList
				effects={buildItemEffects(envelopeOfTheHeavyStrikeFixture)}
			/>,
		);

		// ASSERT
		expect(screen.getByText("Warhammer")).toBeInTheDocument();
	});

	it("puts a padlock on locked effects and explains the lock", () => {
		// ARRANGE & ACT
		const view = render(
			<ItemEffectList effects={buildItemEffects(wishOfTheBlindMonkFixture)} />,
		);

		// ASSERT
		expect(screen.getByLabelText("Locked")).toBeInTheDocument();
		expect(view.container.textContent).toContain(
			"Locks Visibility. Other wishes can't change it.",
		);
	});
});
