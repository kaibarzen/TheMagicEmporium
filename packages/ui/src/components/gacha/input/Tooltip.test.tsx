import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { wishOfTheBlindMonkFixture } from "../../../fixtures/gacha/wishes/WishOfTheBlindMonk";
import { buildItemEffects } from "../effects/buildItemEffects";
import { Tooltip } from "./Tooltip";

const position = { x: 160, y: 0 };

describe("Tooltip", () => {
	it("renders the name, quantity and description", () => {
		// ARRANGE & ACT
		render(
			<Tooltip
				name="Ring of Power"
				description="A potent artifact."
				quantity={3}
				effects={{ title: "Changes", effects: [], notes: [] }}
				position={position}
			/>,
		);

		// ASSERT
		expect(screen.getByText("Ring of Power")).toBeInTheDocument();
		expect(screen.getByText("×3")).toBeInTheDocument();
		expect(screen.getByText("A potent artifact.")).toBeInTheDocument();
	});

	it("lists what the item does to the pull", () => {
		// ARRANGE & ACT
		const view = render(
			<Tooltip
				name={wishOfTheBlindMonkFixture.name}
				description={wishOfTheBlindMonkFixture.system.description.value}
				quantity={wishOfTheBlindMonkFixture.system.quantity}
				effects={buildItemEffects(wishOfTheBlindMonkFixture)}
				position={position}
			/>,
		);

		// ASSERT
		expect(view.container.textContent).toContain("VisibilityBlind");
		expect(view.container.textContent).toContain("Rarity Luck+1");
	});
});
