import { describe, expect, it } from "bun:test";
import { drift, FALL, RISE } from "./drift";

describe("drift", () => {
	it("falls in from just above the top edge", () => {
		// ARRANGE & ACT
		const mover = drift(FALL)(300, 500, 20, false);

		// ASSERT
		expect(mover.pose().y).toBe(-20);
	});

	it("falls downward as it drifts", () => {
		// ARRANGE
		const mover = drift(FALL)(300, 500, 20, false);
		const start = mover.pose().y;

		// ACT
		mover.step(1);

		// ASSERT
		expect(mover.pose().y).toBeGreaterThan(start);
	});

	it("rises in from just below the bottom edge and moves up", () => {
		// ARRANGE
		const mover = drift(RISE)(300, 500, 20, false);
		const start = mover.pose().y;

		// ACT
		mover.step(1);

		// ASSERT
		expect(start).toBe(520);
		expect(mover.pose().y).toBeLessThan(start);
	});

	it("stays upright while rising", () => {
		// ARRANGE
		const mover = drift(RISE)(300, 500, 20, false);

		// ACT
		mover.step(2);

		// ASSERT
		expect(Math.abs(mover.pose().angle)).toBeLessThanOrEqual(RISE.tumble);
	});

	it("has faded out by the time it leaves the card", () => {
		// ARRANGE
		const mover = drift(FALL)(300, 500, 20, false);
		let last = mover.pose();

		// ACT
		while (mover.step(0.05)) {
			last = mover.pose();
		}

		// ASSERT
		expect(last.alpha).toBeLessThan(0.1);
	});
});
