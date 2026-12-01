import { describe, expect, it } from "bun:test";
import { gust } from "./gust";

describe("gust", () => {
	it("blows in from just beyond the left edge", () => {
		// ARRANGE & ACT
		const mover = gust(300, 500, 20, false);

		// ASSERT
		expect(mover.pose().x).toBe(-20);
	});

	it("always blows to the right, faster in the gusts and slower between", () => {
		// ARRANGE: a wide card, so the crossing spans several gusts
		const mover = gust(3000, 500, 20, false);
		const steps = [];
		let x = mover.pose().x;

		// ACT
		while (mover.step(0.05)) {
			const next = mover.pose().x;
			steps.push(next - x);
			x = next;
		}

		// ASSERT
		expect(steps.every((step) => step > 0)).toBe(true);
		expect(Math.max(...steps)).toBeGreaterThan(Math.min(...steps) * 1.5);
	});

	it("is faded out at both edges and shows in the middle", () => {
		// ARRANGE
		const mover = gust(300, 500, 20, false);
		const entering = mover.pose().alpha;
		let middle = 0;

		// ACT
		while (mover.step(0.02)) {
			const pose = mover.pose();
			if (Math.abs(pose.x - 150) < 5) {
				middle = pose.alpha;
			}
		}

		// ASSERT
		expect(entering).toBe(0);
		expect(middle).toBe(1);
	});
});
