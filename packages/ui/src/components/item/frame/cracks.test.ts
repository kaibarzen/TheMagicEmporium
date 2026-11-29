import { describe, expect, it } from "bun:test";
import { CRACK_STYLES } from "@tme/shared/src/types/itemAppearance";
import { generateCracks, taper } from "./cracks";

const WIDTH = 460;
const HEIGHT = 1200;

/** Every x, y pair in an SVG path built from M and L commands */
const points = (path: string): { x: number; y: number }[] => {
	return [...path.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map((match) => ({
		x: Number(match[1]),
		y: Number(match[2]),
	}));
};

const toEdge = (point: { x: number; y: number }): number => {
	return Math.min(point.x, WIDTH - point.x, point.y, HEIGHT - point.y);
};

describe("generateCracks", () => {
	for (const style of CRACK_STYLES) {
		it(`cracks the same seed the same way every time in ${style}`, () => {
			// ARRANGE & ACT
			const first = generateCracks(style, "The Ashen Vow", WIDTH, HEIGHT);
			const second = generateCracks(style, "The Ashen Vow", WIDTH, HEIGHT);

			// ASSERT
			expect(first.length).toBeGreaterThan(0);
			expect(first).toEqual(second);
		});

		it(`keeps every ${style} crack within the frame band`, () => {
			// ARRANGE & ACT
			const cracks = generateCracks(style, "The Ashen Vow", WIDTH, HEIGHT);

			// ASSERT
			for (const crack of cracks) {
				for (const point of points(crack.d)) {
					expect(toEdge(point)).toBeLessThan(45);
				}
			}
		});
	}

	it("leaves a card too small for its corner ornaments uncracked", () => {
		// ARRANGE & ACT
		const cracks = generateCracks("GEMS", "The Ashen Vow", 100, 100);

		// ASSERT
		expect(cracks).toEqual([]);
	});

	it("breaks GEMS fractures from the corners", () => {
		// ARRANGE & ACT
		const cracks = generateCracks("GEMS", "The Ashen Vow", WIDTH, HEIGHT);

		// ASSERT
		for (const crack of cracks) {
			const start = points(crack.d)[0];
			const nearCorner = Math.min(
				Math.hypot(start.x, start.y),
				Math.hypot(WIDTH - start.x, start.y),
				Math.hypot(start.x, HEIGHT - start.y),
				Math.hypot(WIDTH - start.x, HEIGHT - start.y),
			);
			const isBranch = nearCorner > 30;
			// Main fractures and shards start at a gem; branches fork off them, still near the edge
			expect(isBranch ? toEdge(start) : nearCorner).toBeLessThan(30);
		}
	});
});

describe("taper", () => {
	it("narrows a crack to a point at its end", () => {
		// ARRANGE
		const line = [
			{ x: 0, y: 0 },
			{ x: 10, y: 0 },
			{ x: 20, y: 0 },
		];

		// ACT
		const outline = points(taper(line, 4));

		// ASSERT
		expect(outline[0]).toEqual({ x: 0, y: 2 });
		expect(outline[2]).toEqual({ x: 20, y: 0 });
		expect(outline[outline.length - 1]).toEqual({ x: 0, y: -2 });
	});
});
