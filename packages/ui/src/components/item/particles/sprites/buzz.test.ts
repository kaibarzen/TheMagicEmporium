import { describe, expect, it } from "bun:test";
import { buzz } from "./buzz";

describe("buzz", () => {
	it("stays over the card for its whole life", () => {
		// ARRANGE
		const mover = buzz(300, 500, 20, false);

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

	it("darts fast between slow hovers", () => {
		// ARRANGE
		const mover = buzz(300, 500, 20, false);
		const speeds = [];
		let last = mover.pose();

		// ACT
		while (mover.step(0.02)) {
			const pose = mover.pose();
			speeds.push(Math.hypot(pose.x - last.x, pose.y - last.y) / 0.02);
			last = pose;
		}

		// ASSERT
		const sorted = [...speeds].sort((a, b) => a - b);
		const slow = sorted[Math.floor(sorted.length * 0.3)];
		const fast = sorted[sorted.length - 1];
		expect(fast).toBeGreaterThan(slow * 4);
	});
});
