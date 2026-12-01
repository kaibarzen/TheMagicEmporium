import { describe, expect, it } from "bun:test";
import { drip } from "./drip";

describe("drip", () => {
	it("swells on the top border before it lets go", () => {
		// ARRANGE
		const mover = drip(300, 500, 20, false);
		const born = mover.pose();

		// ACT
		mover.step(0.5);
		const swelling = mover.pose();

		// ASSERT
		expect(born.y).toBe(10);
		expect(swelling.y).toBe(10);
		expect(swelling.scale).toBeGreaterThan(born.scale);
	});

	it("falls faster and faster once it lets go", () => {
		// ARRANGE
		const mover = drip(300, 500, 20, false);
		mover.step(2.7);
		const first = mover.pose().y;

		// ACT
		mover.step(0.1);
		const second = mover.pose().y;
		mover.step(0.1);
		const third = mover.pose().y;

		// ASSERT
		expect(second - first).toBeGreaterThan(0);
		expect(third - second).toBeGreaterThan(second - first);
	});

	it("hangs straight down the whole way", () => {
		// ARRANGE
		const mover = drip(300, 500, 20, false);

		// ACT
		const angles = [];
		while (mover.step(0.05)) {
			angles.push(mover.pose().angle);
		}

		// ASSERT
		expect(angles.every((angle) => angle === 0)).toBe(true);
	});

	it("has faded out by the time it is gone", () => {
		// ARRANGE
		const mover = drip(300, 500, 20, false);
		let last = mover.pose();

		// ACT
		while (mover.step(0.02)) {
			last = mover.pose();
		}

		// ASSERT
		expect(last.alpha).toBeLessThan(0.1);
	});
});
