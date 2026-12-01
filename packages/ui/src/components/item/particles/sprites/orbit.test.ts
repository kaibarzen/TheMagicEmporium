import { describe, expect, it } from "bun:test";
import type { SpritePose } from "./mover";
import { orbit } from "./orbit";

describe("orbit", () => {
	it("passes behind the middle on the far half of the ring and in front on the near half", () => {
		// ARRANGE
		const mover = orbit(360, 220, 20, false);

		// ACT
		const poses: SpritePose[] = [];
		for (let i = 0; i < 300 && mover.step(0.05); i++) {
			poses.push(mover.pose());
		}

		// ASSERT: the bob blurs the line by up to 4px, so only the clear cases count
		const far = poses.filter((pose) => pose.y < 110 - 4);
		const near = poses.filter((pose) => pose.y > 110 + 4);
		expect(far.length).toBeGreaterThan(0);
		expect(near.length).toBeGreaterThan(0);
		expect(far.every((pose) => pose.behind)).toBe(true);
		expect(near.every((pose) => !pose.behind)).toBe(true);
	});

	it("looks smaller far away than close up", () => {
		// ARRANGE
		const mover = orbit(360, 220, 20, false);
		const poses: SpritePose[] = [];

		// ACT
		for (let i = 0; i < 400 && mover.step(0.05); i++) {
			poses.push(mover.pose());
		}

		// ASSERT
		const behind = poses.filter((pose) => pose.behind);
		const front = poses.filter((pose) => !pose.behind);
		const average = (list: SpritePose[]): number => {
			return list.reduce((sum, pose) => sum + pose.scale, 0) / list.length;
		};
		expect(average(behind)).toBeLessThan(average(front));
	});

	it("stays on a ring round the middle", () => {
		// ARRANGE
		const mover = orbit(360, 220, 20, false);

		// ACT
		const poses: SpritePose[] = [];
		for (let i = 0; i < 300 && mover.step(0.05); i++) {
			poses.push(mover.pose());
		}

		// ASSERT
		for (const pose of poses) {
			expect(Math.abs(pose.x - 180)).toBeLessThanOrEqual(360 * 0.42 * 1.1);
			expect(Math.abs(pose.y - 110)).toBeLessThanOrEqual(
				360 * 0.42 * 1.1 * 0.3 + 4,
			);
		}
	});
});
