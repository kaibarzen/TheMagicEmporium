import { describe, expect, it } from "bun:test";
import { SWIM, WANDER, type WanderStyle, wander } from "./wander";

const STYLES: [string, WanderStyle][] = [
	["WANDER", WANDER],
	["SWIM", SWIM],
];

describe("wander", () => {
	for (const [name, style] of STYLES) {
		describe(name, () => {
			it("stays over the card for its whole life", () => {
				// ARRANGE
				const mover = wander(style)(300, 500, 20, false);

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

			it("faces the way it moves", () => {
				// ARRANGE
				const mover = wander(style)(300, 500, 20, false);
				mover.step(1);
				const before = mover.pose();

				// ACT
				mover.step(0.01);
				const after = mover.pose();

				// ASSERT
				const moved = Math.atan2(after.x - before.x, -(after.y - before.y));
				expect(Math.cos(moved - after.angle)).toBeGreaterThan(0.99);
			});

			it("fades out before it leaves", () => {
				// ARRANGE
				const mover = wander(style)(300, 500, 20, false);
				let last = mover.pose();

				// ACT
				while (mover.step(0.02)) {
					last = mover.pose();
				}

				// ASSERT
				expect(last.alpha).toBeLessThan(0.05);
			});
		});
	}

	it("swims slower than it wanders", () => {
		// ARRANGE
		const travelled = (style: WanderStyle): number => {
			const mover = wander(style)(300, 500, 20, false);
			mover.step(0.5);
			const before = mover.pose();
			mover.step(0.1);
			const after = mover.pose();
			return Math.hypot(after.x - before.x, after.y - before.y);
		};

		// ACT
		const swum = travelled(SWIM);
		const wandered = travelled(WANDER);

		// ASSERT
		expect(swum).toBeLessThan(wandered);
	});
});
