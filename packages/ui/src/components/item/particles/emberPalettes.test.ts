import { describe, expect, it } from "bun:test";
import { EMBER_PALETTES } from "./emberPalettes";
import { NO_TINT } from "./particleTint";

describe("EMBER_PALETTES", () => {
	it("burns BRIGHT embers white-hot and cools them to red", () => {
		// ARRANGE
		const palette = EMBER_PALETTES.BRIGHT;

		// ACT
		const hot = palette.core({ heat: 1, hue: 0, age: 0, tint: NO_TINT }, 1);
		const cold = palette.core({ heat: 0, hue: 0, age: 0, tint: NO_TINT }, 1);

		// ASSERT
		expect(hot).toBe("rgba(255, 238, 180, 1)");
		expect(cold).toBe("rgba(190, 40, 15, 1)");
	});

	it("paints BLACK embers over the card instead of lighting it", () => {
		// ARRANGE & ACT
		const palette = EMBER_PALETTES.BLACK;

		// ASSERT
		expect(palette.coreBlend).toBe("source-over");
	});

	it("colours each WISPS ember by its own hue", () => {
		// ARRANGE
		const palette = EMBER_PALETTES.WISPS;

		// ACT
		const red = palette.core({ heat: 1, hue: 0, age: 0, tint: NO_TINT }, 1);
		const blue = palette.core({ heat: 1, hue: 240, age: 0, tint: NO_TINT }, 1);

		// ASSERT
		expect(red).not.toBe(blue);
	});

	it("turns a WISPS ember's hue as it ages", () => {
		// ARRANGE
		const palette = EMBER_PALETTES.WISPS;

		// ACT
		const young = palette.halo({ heat: 1, hue: 0, age: 0, tint: NO_TINT }, 1);
		const old = palette.halo({ heat: 1, hue: 0, age: 2, tint: NO_TINT }, 1);

		// ASSERT
		expect(young).not.toBe(old);
	});

	it("glows STARS in the card's accent colour", () => {
		// ARRANGE
		const palette = EMBER_PALETTES.STARS;

		// ACT
		const halo = palette.halo(
			{ heat: 1, hue: 0, age: 0, tint: [63, 208, 201] },
			1,
		);

		// ASSERT
		expect(halo).toBe("rgba(63, 208, 201, 1)");
	});

	it("whitens a fresh STARS core and lets it settle into the accent", () => {
		// ARRANGE
		const palette = EMBER_PALETTES.STARS;
		const tint: [number, number, number] = [200, 0, 0];

		// ACT
		const fresh = palette.core({ heat: 1, hue: 0, age: 0, tint }, 1);
		const faded = palette.core({ heat: 0, hue: 0, age: 0, tint }, 1);

		// ASSERT
		expect(fresh).toBe("rgba(241, 191, 191, 1)");
		expect(faded).toBe("rgba(214, 64, 64, 1)");
	});

	it("draws STARS as stars rather than dots", () => {
		// ARRANGE & ACT
		const palette = EMBER_PALETTES.STARS;

		// ASSERT
		expect(palette.shape).toBe("STAR");
		expect(palette.tinted).toBe(true);
	});
});
