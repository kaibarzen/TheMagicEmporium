import { describe, expect, it } from "bun:test";
import { crawl, createTrack, trackPoint } from "./crawl";

describe("crawl track", () => {
	it("runs clockwise from the top-left corner along the top edge", () => {
		// ARRANGE
		const track = createTrack(100, 200, 10);

		// ACT
		const point = trackPoint(track, 30);

		// ASSERT
		expect(point).toEqual({ x: 40, y: 10, dx: 1, dy: 0 });
	});

	it("turns down the right edge after the top-right corner", () => {
		// ARRANGE
		const track = createTrack(100, 200, 10);

		// ACT
		const point = trackPoint(track, track.width + 5);

		// ASSERT
		expect(point).toEqual({ x: 90, y: 15, dx: 0, dy: 1 });
	});

	it("comes back to where it started after a full lap", () => {
		// ARRANGE
		const track = createTrack(100, 200, 10);

		// ACT
		const lap = trackPoint(track, track.length + 30);

		// ASSERT
		expect(lap).toEqual(trackPoint(track, 30));
	});

	it("walks backwards past the start onto the left edge", () => {
		// ARRANGE
		const track = createTrack(100, 200, 10);

		// ACT
		const point = trackPoint(track, -5);

		// ASSERT
		expect(point).toEqual({ x: 10, y: 15, dx: 0, dy: -1 });
	});
});

describe("crawl", () => {
	it("keeps to the inside of the card's border", () => {
		// ARRANGE
		const mover = crawl(300, 500, 20, false);

		// ACT
		const poses = [];
		for (let i = 0; i < 400 && mover.step(0.02); i++) {
			poses.push(mover.pose());
		}

		// ASSERT
		for (const pose of poses) {
			const nearSide = Math.min(pose.x, 300 - pose.x, pose.y, 500 - pose.y);
			expect(nearSide).toBeGreaterThanOrEqual(10);
			expect(nearSide).toBeLessThanOrEqual(10 + 4 + 18);
		}
	});

	it("fades in after it appears", () => {
		// ARRANGE
		const mover = crawl(300, 500, 20, false);

		// ACT
		const born = mover.pose().alpha;
		mover.step(1);
		const settled = mover.pose().alpha;

		// ASSERT
		expect(born).toBe(0);
		expect(settled).toBe(1);
	});

	it("leaves the card once its time is up", () => {
		// ARRANGE
		const mover = crawl(300, 500, 20, false);

		// ACT
		const alive = mover.step(60);

		// ASSERT
		expect(alive).toBe(false);
	});
});
