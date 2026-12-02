import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { equipmentDetails } from "@tme/library/src/item/equipment/equipment.details";
import { Equipment } from "@tme/library/src/item/equipment/equipment.types";
import { Rarity } from "@tme/library/src/item/item.types";
import { metalFromColor, RARITY_METAL } from "../metal/metal";
import { Header } from "./Header";
import { arrangeArtifactPips, arrangeRow } from "./pipLayout";

describe("Header", () => {
	it("shows the rarity label", () => {
		// ARRANGE & ACT
		render(
			<Header
				name="Blade"
				rarity={Rarity.Legendary}
				baseTitle={equipmentDetails[Equipment.Relic].title}
				currency={0}
			/>,
		);

		// ASSERT
		expect(screen.getByText("Legendary")).toBeInTheDocument();
	});

	it("strips the rarity prefix from the name", () => {
		// ARRANGE & ACT
		render(
			<Header
				name="Very Rare Cloak of Shadows"
				rarity={Rarity.VeryRare}
				baseTitle={equipmentDetails[Equipment.Relic].title}
				currency={0}
			/>,
		);

		// ASSERT
		expect(screen.getByText("Cloak of Shadows")).toBeInTheDocument();
	});

	it("formats currency with thousands separators and a gp suffix", () => {
		// ARRANGE & ACT
		render(
			<Header
				name="Ring"
				rarity={Rarity.Rare}
				baseTitle={equipmentDetails[Equipment.Relic].title}
				currency={12500}
			/>,
		);

		// ASSERT
		expect(screen.getByText("12,500 gp")).toBeInTheDocument();
	});

	it("shows one divider diamond for common items", () => {
		// ARRANGE & ACT
		render(
			<Header
				name="Ring"
				rarity={Rarity.Common}
				baseTitle={equipmentDetails[Equipment.Relic].title}
				currency={0}
			/>,
		);

		// ASSERT
		expect(screen.getAllByTestId("rarity-pip")).toHaveLength(1);
	});

	it("shows five divider diamonds for legendary items", () => {
		// ARRANGE & ACT
		render(
			<Header
				name="Ring"
				rarity={Rarity.Legendary}
				baseTitle={equipmentDetails[Equipment.Relic].title}
				currency={0}
			/>,
		);

		// ASSERT
		expect(screen.getAllByTestId("rarity-pip")).toHaveLength(5);
	});

	it("shows six divider diamonds for artifacts", () => {
		// ARRANGE & ACT
		render(
			<Header
				name="The Ashen Vow"
				rarity={Rarity.Artifact}
				baseTitle={equipmentDetails[Equipment.Greatsword].title}
				currency={0}
			/>,
		);

		// ASSERT
		expect(screen.getAllByTestId("rarity-pip")).toHaveLength(6);
	});

	it("labels artifacts as Artifact", () => {
		// ARRANGE & ACT
		render(
			<Header
				name="The Ashen Vow"
				rarity={Rarity.Artifact}
				baseTitle={equipmentDetails[Equipment.Greatsword].title}
				currency={0}
			/>,
		);

		// ASSERT
		expect(screen.getByText("Artifact")).toBeInTheDocument();
	});

	it("renders the base equipment title", () => {
		// ARRANGE & ACT
		render(
			<Header
				name="Ring"
				rarity={Rarity.Common}
				baseTitle={equipmentDetails[Equipment.Relic].title}
				currency={0}
			/>,
		);

		// ASSERT
		expect(screen.getByText("Relic")).toBeInTheDocument();
	});

	it("wears the metal of its rarity", () => {
		// ARRANGE & ACT
		const view = render(
			<Header
				name="Ring"
				rarity={Rarity.Uncommon}
				baseTitle={equipmentDetails[Equipment.Relic].title}
				currency={0}
			/>,
		);

		// ASSERT
		const root = view.container.firstElementChild as HTMLElement;
		expect(root.style.getPropertyValue("--metal")).toBe(
			RARITY_METAL[Rarity.Uncommon].base,
		);
	});

	it("wears the colours it is given instead of its rarity's", () => {
		// ARRANGE
		const colors = {
			accent: "#3fd0c9",
			metal: metalFromColor("#7f9bb8"),
			cycles: false,
		};

		// ACT
		const view = render(
			<Header
				name="Ring"
				rarity={Rarity.Legendary}
				baseTitle={equipmentDetails[Equipment.Relic].title}
				currency={0}
				colors={colors}
			/>,
		);

		// ASSERT
		const root = view.container.firstElementChild as HTMLElement;
		expect(root.style.getPropertyValue("--rarity-color")).toBe("#3fd0c9");
		expect(root.style.getPropertyValue("--metal")).toBe("#7f9bb8");
	});

	it("shows the description when one is given", () => {
		// ARRANGE & ACT
		render(
			<Header
				name="Ring"
				rarity={Rarity.Rare}
				baseTitle={equipmentDetails[Equipment.Relic].title}
				currency={0}
				description="Cold as a winter well."
			/>,
		);

		// ASSERT
		expect(screen.getByText("Cold as a winter well.")).toBeInTheDocument();
	});

	it("shows the lore when it is given", () => {
		// ARRANGE & ACT
		render(
			<Header
				name="Ring"
				rarity={Rarity.Rare}
				baseTitle={equipmentDetails[Equipment.Relic].title}
				currency={0}
				lore="Lost by a queen, found by a thief."
			/>,
		);

		// ASSERT
		expect(
			screen.getByText("Lost by a queen, found by a thief."),
		).toBeInTheDocument();
	});

	it("places the description before the base and price, and the lore after", () => {
		// ARRANGE & ACT
		const view = render(
			<Header
				name="Ring"
				rarity={Rarity.Rare}
				baseTitle={equipmentDetails[Equipment.Relic].title}
				currency={0}
				description="Cold as a winter well."
				lore="Lost by a queen, found by a thief."
			/>,
		);

		// ASSERT
		const text = view.container.textContent ?? "";
		const description = text.indexOf("Cold as a winter well.");
		const base = text.indexOf("Relic");
		const lore = text.indexOf("Lost by a queen, found by a thief.");
		expect(description).toBeLessThan(base);
		expect(base).toBeLessThan(lore);
	});

	it("leaves out the description and lore when neither is set", () => {
		// ARRANGE & ACT
		const view = render(
			<Header
				name="Ring"
				rarity={Rarity.Rare}
				baseTitle={equipmentDetails[Equipment.Relic].title}
				currency={0}
				description={null}
				lore={null}
			/>,
		);

		// ASSERT
		expect(view.container.querySelectorAll("p")).toHaveLength(0);
	});

	it("tiles an artifact's diamonds into a cluster by default", () => {
		// ARRANGE & ACT
		render(
			<Header
				name="The Ashen Vow"
				rarity={Rarity.Artifact}
				baseTitle={equipmentDetails[Equipment.Greatsword].title}
				currency={0}
			/>,
		);

		// ASSERT
		expect(screen.getAllByTestId("rarity-pip")).toHaveLength(6);
		expect(
			screen.getByTestId("rarity-pip-divider").getAttribute("height"),
		).toBe(String(arrangeArtifactPips("CLUSTER").height));
	});

	it("arranges an artifact's diamonds in the layout it asks for", () => {
		// ARRANGE & ACT
		render(
			<Header
				name="The Ashen Vow"
				rarity={Rarity.Artifact}
				baseTitle={equipmentDetails[Equipment.Greatsword].title}
				currency={0}
				pips="ROSETTE"
			/>,
		);

		// ASSERT
		expect(screen.getAllByTestId("rarity-pip")).toHaveLength(6);
		expect(
			screen.getByTestId("rarity-pip-divider").getAttribute("height"),
		).toBe(String(arrangeArtifactPips("ROSETTE").height));
	});

	it("keeps other rarities' diamonds in a row whatever layout is asked for", () => {
		// ARRANGE & ACT
		render(
			<Header
				name="Dawnbreaker"
				rarity={Rarity.Legendary}
				baseTitle={equipmentDetails[Equipment.Greatsword].title}
				currency={0}
				pips="ROSETTE"
			/>,
		);

		// ASSERT
		expect(screen.getAllByTestId("rarity-pip")).toHaveLength(5);
		expect(
			screen.getByTestId("rarity-pip-divider").getAttribute("height"),
		).toBe(String(arrangeRow(5).height));
	});
});
