import { describe, expect, it } from "bun:test";
import { wander } from "./wander";

describe("wander", () => {
	it("stays over the card for its whole life", () => {
		// ARRANGE
		const mover = wander(300, 500, 20, false);

		// ACT
		const poses = [];
		while (mover.step(0.02)) {
			poses.push(mover.pose());
		}

		// ASSERT
		for (const pose of poses) {
			expect(pose.x).toBeGreaterThanOrEqual(0);
			expect(pose.x).toBeLessThanOrEqual(300);
			expect(pose.y).toBeGreaterThanOrEqual(0);
			expect(pose.y).toBeLessThanOrEqual(500);
		}
	});

	it("faces the way it flies", () => {
		// ARRANGE
		const mover = wander(300, 500, 20, false);
		mover.step(1);
		const before = mover.pose();

		// ACT
		mover.step(0.01);
		const after = mover.pose();

		// ASSERT
		const flown = Math.atan2(after.x - before.x, -(after.y - before.y));
		expect(Math.cos(flown - after.angle)).toBeGreaterThan(0.99);
	});

	it("fades out before it leaves", () => {
		// ARRANGE
		const mover = wander(300, 500, 20, false);
		let last = mover.pose();

		// ACT
		while (mover.step(0.02)) {
			last = mover.pose();
		}

		// ASSERT
		expect(last.alpha).toBeLessThan(0.05);
	});
});
