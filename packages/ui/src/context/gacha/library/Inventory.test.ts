import { describe, expect, it } from "bun:test";
import { namespace } from "@tme/shared/src/namespaceConfig";
import { Gacha } from "./Gacha";
import { Inventory } from "./Inventory";
import { PullProcess } from "./PullProcess";

const freshInventory = (): Inventory => {
	// In fixture mode (no actor) the inventory exposes the bundled envelope and
	// wish fixtures and skips all Foundry document writes.
	return new Inventory(new Gacha());
};

describe("Inventory (fixture mode)", () => {
	it("exposes the bundled envelope and wish fixtures", () => {
		// ARRANGE
		const inventory = freshInventory();

		// ACT
		const envelopes = inventory.getActorEnvelopes();
		const wishes = inventory.getActorWishes();

		// ASSERT
		expect(envelopes.length).toBeGreaterThan(0);
		expect(wishes.length).toBeGreaterThan(0);
	});

	it("stores and reads back a selected wish per slot", () => {
		// ARRANGE
		const inventory = freshInventory();
		const wish = inventory.getActorWishes()[0];
		const wishId = wish.flags[namespace.gacha.id].id;

		// ACT
		inventory.setWish(2, wish);

		// ASSERT
		// MobX proxies the stored object, so compare by identity field, not ref.
		expect(inventory.getWish(2)?.flags[namespace.gacha.id].id).toBe(wishId);
		expect(inventory.getWish(0)).toBeNull();
	});

	it("locks a wish in other slots once it is selected", () => {
		// ARRANGE
		const inventory = freshInventory();
		const wish = inventory.getActorWishes()[0];
		const wishId = wish.flags[namespace.gacha.id].id;

		// ACT
		inventory.setWish(0, wish);
		const sameSlot = inventory
			.getAvailableWishes(0)
			.find((entry) => entry.item.flags[namespace.gacha.id].id === wishId);
		const otherSlot = inventory
			.getAvailableWishes(1)
			.find((entry) => entry.item.flags[namespace.gacha.id].id === wishId);

		// ASSERT
		expect(sameSlot?.locked).toBe(false);
		expect(otherSlot?.locked).toBe(true);
	});

	it("resolves the pull from the selected envelope", () => {
		// ARRANGE
		const inventory = freshInventory();
		const envelope = inventory.getActorEnvelopes()[0];
		const expected = PullProcess.fromOperations(
			envelope.flags[namespace.gacha.id].operations,
		);

		// ACT
		inventory.setEnvelope(envelope);
		const resolved = inventory.resolveSelected();

		// ASSERT
		expect(resolved.revealAmount.getValue()).toBe(
			expected.revealAmount.getValue(),
		);
		expect(resolved.pickAmount.getValue()).toBe(expected.pickAmount.getValue());
	});

	it("empties and closes the wish slots that close", () => {
		// ARRANGE
		const inventory = freshInventory();
		const [first, second] = inventory.getActorWishes();
		inventory.setWish(0, first);
		inventory.setWish(1, second);
		inventory.isWishSelectOpen[1] = true;

		// ACT
		inventory.closeWishSlotsFrom(1);

		// ASSERT
		expect(inventory.getWish(0)?.id).toBe(first.id);
		expect(inventory.getWish(1)).toBeNull();
		expect(inventory.isWishSelectOpen[1]).toBe(false);
	});

	it("clears the selected envelope when set to null", () => {
		// ARRANGE
		const inventory = freshInventory();
		inventory.setEnvelope(inventory.getActorEnvelopes()[0]);

		// ACT
		inventory.setEnvelope(null);

		// ASSERT
		expect(inventory.envelopeSelected).toBeNull();
	});

	it("does not throw when queueing consume/award without an actor", () => {
		// ARRANGE
		const inventory = freshInventory();
		inventory.setEnvelope(inventory.getActorEnvelopes()[0]);

		// ACT & ASSERT
		expect(() => inventory.queueConsumeItem()).not.toThrow();
		expect(() => inventory.queueAwardItems([])).not.toThrow();
	});

	it("resolves closeAll immediately when nothing is open", async () => {
		// ARRANGE
		const inventory = freshInventory();

		// ACT
		const result = inventory.closeAll();

		// ASSERT
		await expect(result).resolves.toBeUndefined();
	});

	it("previews a hovered envelope in place of the selected one", () => {
		// ARRANGE
		const inventory = freshInventory();
		const [selected, hovered] = inventory.getActorEnvelopes();
		inventory.setEnvelope(selected);

		// ACT
		inventory.previewEnvelope(hovered);

		// ASSERT
		expect(inventory.preview?.item.id).toBe(hovered.id);
		expect(inventory.preview?.replaces?.id).toBe(selected.id);
		expect(inventory.preview?.selection.envelope?.id).toBe(hovered.id);
	});

	it("previews nothing when hovering the envelope that is already selected", () => {
		// ARRANGE
		const inventory = freshInventory();
		const envelope = inventory.getActorEnvelopes()[0];
		inventory.setEnvelope(envelope);

		// ACT
		inventory.previewEnvelope(envelope);

		// ASSERT
		expect(inventory.preview).toBeNull();
	});

	it("previews a hovered wish in its own slot only", () => {
		// ARRANGE
		const inventory = freshInventory();
		const wish = inventory.getActorWishes()[0];

		// ACT
		inventory.previewWish(2, wish);

		// ASSERT
		expect(inventory.preview?.replaces).toBeNull();
		expect(inventory.preview?.selection.wishes[2]?.id).toBe(wish.id);
		expect(inventory.preview?.selection.wishes[0]).toBeNull();
		expect(inventory.getWish(2)).toBeNull();
	});

	it("drops the preview once a pick is made", () => {
		// ARRANGE
		const inventory = freshInventory();
		const wish = inventory.getActorWishes()[0];
		inventory.previewWish(0, wish);

		// ACT
		inventory.setWish(0, wish);

		// ASSERT
		expect(inventory.preview).toBeNull();
	});

	it("applies a selection's wishes after its envelope", () => {
		// ARRANGE
		const inventory = freshInventory();
		const envelope = inventory.getActorEnvelopes()[0];
		const wish = inventory.getActorWishes()[0];
		const expected = PullProcess.fromOperations([
			...envelope.flags[namespace.gacha.id].operations,
			...wish.flags[namespace.gacha.id].operations,
		]);

		// ACT
		const resolved = inventory.resolve({ envelope, wishes: [null, wish] });

		// ASSERT
		expect(resolved.revealAmount.getValue()).toBe(
			expected.revealAmount.getValue(),
		);
		expect(resolved.pickAmount.getValue()).toBe(expected.pickAmount.getValue());
		expect(resolved.rarityLuck.getValue()).toBe(expected.rarityLuck.getValue());
		expect(resolved.floatLuck.getValue()).toBe(expected.floatLuck.getValue());
	});
});
