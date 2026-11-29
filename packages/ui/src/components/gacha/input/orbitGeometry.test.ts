import { describe, expect, it } from "bun:test";
import {
	chooseTooltipPlacement,
	computeOrbitPosition,
	computeTooltipPlacements,
	ORBIT_RADIUS,
	type TooltipMeasurement,
} from "./orbitGeometry";

const measurement = (originX: number): TooltipMeasurement => {
	return {
		originX,
		originY: 450,
		scale: 1,
		width: 262,
		height: 300,
		viewportWidth: 1600,
		viewportHeight: 900,
	};
};

describe("computeOrbitPosition", () => {
	it("places the first item at the top of the orbit", () => {
		// ARRANGE & ACT
		const position = computeOrbitPosition(0, 5);

		// ASSERT
		expect(position.x).toBeCloseTo(0);
		expect(position.y).toBeCloseTo(-ORBIT_RADIUS);
	});
});

describe("chooseTooltipPlacement", () => {
	it("grows the card away from the orbit when there is room", () => {
		// ARRANGE
		const placements = computeTooltipPlacements({ x: ORBIT_RADIUS, y: 0 });

		// ACT
		const result = chooseTooltipPlacement(placements, measurement(800));

		// ASSERT
		expect(result.placement.dx).toBeCloseTo(1);
		expect(result.shiftX).toBe(0);
	});

	it("moves the card above the item when growing outward leaves the window", () => {
		// ARRANGE
		const placements = computeTooltipPlacements({ x: -ORBIT_RADIUS, y: -10 });

		// ACT
		const result = chooseTooltipPlacement(placements, measurement(240));

		// ASSERT
		expect(result.placement.dy).toBe(-1);
		expect(result.shiftX).toBeGreaterThan(0);
	});

	it("moves the card below an item near the top of the window", () => {
		// ARRANGE
		const placements = computeTooltipPlacements({ x: -ORBIT_RADIUS, y: -10 });
		const nearTop = { ...measurement(240), originY: 200 };

		// ACT
		const result = chooseTooltipPlacement(placements, nearTop);

		// ASSERT
		expect(result.placement.dy).toBe(1);
	});
});
