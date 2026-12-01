import { afterEach, describe, expect, it, spyOn } from "bun:test";
import {
	drawSprite,
	flapScale,
	rollSpriteSize,
	SPRITE_SIZE_RANGES,
	type SpriteImage,
	spriteSystem,
} from "./spriteSystem";

const image = (width: number, height: number): SpriteImage => {
	return { source: {} as CanvasImageSource, width, height };
};

/** A canvas context that records the size every image is drawn at */
const recordingContext = (drawn: number[][]): CanvasRenderingContext2D => {
	const context: Partial<CanvasRenderingContext2D> = {
		save: (): void => {},
		restore: (): void => {},
		translate: (): void => {},
		rotate: (): void => {},
		scale: (): void => {},
		drawImage: (...args: unknown[]): void => {
			drawn.push([args[3] as number, args[4] as number]);
		},
	};
	return context as CanvasRenderingContext2D;
};

describe("sprite system", () => {
	afterEach(() => {
		spyOn(Math, "random").mockRestore();
	});

	it("rolls sizes within the range", () => {
		// ARRANGE
		const range = SPRITE_SIZE_RANGES.MEDIUM;

		// ACT
		const sizes = Array.from({ length: 200 }, () => rollSpriteSize(range));

		// ASSERT
		for (const size of sizes) {
			expect(size).toBeGreaterThanOrEqual(range[0]);
			expect(size).toBeLessThanOrEqual(range[1]);
		}
	});

	it("rolls mostly small sprites, so large ones stand out", () => {
		// ARRANGE
		const range = SPRITE_SIZE_RANGES.LARGE;
		const middle = (range[0] + range[1]) / 2;

		// ACT
		const sizes = Array.from({ length: 2000 }, () => rollSpriteSize(range));

		// ASSERT
		const small = sizes.filter((size) => size < middle).length;
		expect(small).toBeGreaterThan(sizes.length * 0.6);
	});

	it("gives every sprite one of its images", () => {
		// ARRANGE
		const images = [image(10, 10), image(20, 20)];
		const system = spriteSystem("CRAWL", images, "SMALL", null);

		// ACT
		const sprites = Array.from({ length: 50 }, () => {
			return system.spawn(300, 500, true);
		});

		// ASSERT
		for (const sprite of sprites) {
			expect(images).toContain(sprite.image);
		}
	});

	it("draws a sprite with its longest side at its size, keeping its shape", () => {
		// ARRANGE
		const system = spriteSystem("WANDER", [image(200, 100)], "SMALL", null);
		const sprite = system.spawn(300, 500, true);
		const drawn: number[][] = [];

		// ACT
		drawSprite(recordingContext(drawn), sprite, null);

		// ASSERT
		expect(drawn).toHaveLength(1);
		expect(drawn[0][0]).toBeCloseTo(sprite.size, 6);
		expect(drawn[0][1]).toBeCloseTo(sprite.size / 2, 6);
	});

	it("skips a sprite that has faded out entirely", () => {
		// ARRANGE
		spyOn(Math, "random").mockReturnValue(0);
		const system = spriteSystem("CRAWL", [image(10, 10)], "SMALL", null);
		const sprite = system.spawn(300, 500, false);
		const drawn: number[][] = [];

		// ACT
		drawSprite(recordingContext(drawn), sprite, null);

		// ASSERT
		expect(drawn).toEqual([]);
	});

	it("draws a sprite on the back canvas while it passes behind the header art", () => {
		// ARRANGE
		const system = spriteSystem("ORBIT", [image(10, 10)], "SMALL", null);
		const sprites = Array.from({ length: 60 }, () => {
			return system.spawn(360, 220, true);
		});

		// ACT
		const layers = sprites.map((sprite) => {
			return [system.layer(sprite), sprite.mover.pose().behind];
		});

		// ASSERT
		for (const layer of layers) {
			expect(layer[0]).toBe(layer[1] ? "BACK" : "FRONT");
		}
	});

	it("keeps every sprite of a card motion on the front canvas", () => {
		// ARRANGE
		const system = spriteSystem("GUST", [image(10, 10)], "SMALL", null);
		const sprite = system.spawn(300, 500, true);

		// ACT
		const layer = system.layer(sprite);

		// ASSERT
		expect(layer).toBe("FRONT");
	});
});

describe("flapScale", () => {
	it("keeps a sprite without a flap at its full width", () => {
		// ARRANGE & ACT
		const width = flapScale(null, 1.3, 0.4);

		// ASSERT
		expect(width).toBe(1);
	});

	it("folds beating wings but never shuts them", () => {
		// ARRANGE & ACT
		const widths = Array.from({ length: 200 }, (_, index) => {
			return flapScale("WINGS", index * 0.01, 0);
		});

		// ASSERT
		expect(Math.min(...widths)).toBeGreaterThan(0.25);
		expect(Math.max(...widths)).toBeCloseTo(1, 2);
	});

	it("turns a coin over so its back shows mirrored", () => {
		// ARRANGE & ACT
		const widths = Array.from({ length: 300 }, (_, index) => {
			return flapScale("COIN", index * 0.01, 0);
		});

		// ASSERT
		expect(Math.min(...widths)).toBeLessThan(-0.9);
		expect(Math.max(...widths)).toBeGreaterThan(0.9);
	});
});
