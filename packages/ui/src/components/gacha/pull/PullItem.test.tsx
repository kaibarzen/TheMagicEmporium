import { describe, expect, it } from "bun:test";
import { render } from "@testing-library/react";
import { AbstractItem } from "@tme/library/src/item/AbstractItem";
import { Equipment } from "@tme/library/src/item/equipment/equipment.types";
import { PullItem } from "./PullItem";

const framedItem = (): AbstractItem => {
	const item = new AbstractItem();
	item.base = Equipment.Greatsword;
	item.appearance = { icon: { frame: "art/frame.png" } };
	return item;
};

describe("PullItem", () => {
	it("lays the item's frame over its icon", () => {
		// ARRANGE & ACT
		const view = render(<PullItem item={framedItem()} visibility={1} />);

		// ASSERT
		const frame = view.container.querySelector("[data-icon-frame]");
		expect(frame?.getAttribute("src")).toBe("art/frame.png");
	});

	it("keeps the frame hidden while the card is sealed", () => {
		// ARRANGE & ACT
		const view = render(<PullItem item={framedItem()} visibility={0} />);

		// ASSERT
		expect(view.container.querySelector("[data-icon-frame]")).toBeNull();
	});

	it("shows no frame for an item without one", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.base = Equipment.Greatsword;

		// ACT
		const view = render(<PullItem item={item} visibility={4} />);

		// ASSERT
		expect(view.container.querySelector("[data-icon-frame]")).toBeNull();
	});
});
