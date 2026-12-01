import { afterEach, describe, expect, it, spyOn } from "bun:test";
import { popIn, sprout } from "./sprout";

describe("sprout", () => {
	afterEach(() => {
		spyOn(Math, "random").mockRestore();
	});

	it("pops in past its size and settles back", () => {
		// ARRANGE & ACT
		const peak = Math.max(
			...Array.from({ length: 100 }, (_, index) => popIn(index / 100)),
		);

		// ASSERT
		expect(popIn(0)).toBeCloseTo(0, 5);
		expect(peak).toBeGreaterThan(1);
		expect(popIn(1)).toBeCloseTo(1, 5);
	});

	it("grows up out of the bottom border", () => {
		// ARRANGE
		spyOn(Math, "random").mockReturnValue(0);

		// ACT
		const mover = sprout(300, 500, 20, false);

		// ASSERT
		const pose = mover.pose();
		expect(pose.y).toBe(490);
		expect(pose.angle).toBeCloseTo(0, 5);
	});

	it("stays in one spot for its whole life", () => {
		// ARRANGE
		const mover = sprout(300, 500, 20, false);
		const start = mover.pose();

		// ACT
		mover.step(1.5);

		// ASSERT
		expect(mover.pose().x).toBe(start.x);
		expect(mover.pose().y).toBe(start.y);
	});

	it("grows from nothing and shrinks back to nothing", () => {
		// ARRANGE
		const mover = sprout(300, 500, 20, false);
		const born = mover.pose().scale;
		let last = born;

		// ACT
		while (mover.step(0.02)) {
			last = mover.pose().scale;
		}

		// ASSERT
		expect(born).toBeCloseTo(0, 5);
		expect(last).toBeLessThan(0.1);
	});
});
