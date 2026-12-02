import { describe, expect, it } from "bun:test";
import { validateItemAppearance } from "./itemAppearance.schema";

describe("itemAppearanceSchema", () => {
	it("accepts an appearance that sets every section", () => {
		// ARRANGE
		const appearance = {
			colors: { accent: "#e0502a", metal: ["#ffd27a", "#c46b2c"] },
			background: {
				image: "{backgroundPath}/ash.jpg",
				blur: "PARTIAL",
				top: { image: "NONE" },
				bottom: { image: "AUTO", blur: "LIGHT" },
			},
			header: { image: "AUTO", deco: "STORM", haze: "HEAT", pips: "AUTO" },
			icon: { frame: "NONE" },
			corners: "AUTO",
			effects: {
				smoke: "BLACK",
				embers: "FIRE",
				sprites: { motion: "CRAWL", images: ["spider.png"], amount: "MILD" },
				cracks: "GEMS",
			},
		};

		// ACT
		const valid = validateItemAppearance(appearance);

		// ASSERT
		expect(validateItemAppearance.errors ?? []).toEqual([]);
		expect(valid).toBe(true);
	});

	it("rejects a field the card does not have", () => {
		// ARRANGE & ACT
		const valid = validateItemAppearance({ effects: { glitter: "MILD" } });

		// ASSERT
		expect(valid).toBe(false);
	});

	it("rejects a value the field does not allow", () => {
		// ARRANGE & ACT
		const valid = validateItemAppearance({ effects: { embers: "GLITTER" } });

		// ASSERT
		expect(valid).toBe(false);
	});

	it("rejects a colour cycle of a single colour", () => {
		// ARRANGE & ACT
		const valid = validateItemAppearance({ colors: { accent: ["#ffffff"] } });

		// ASSERT
		expect(valid).toBe(false);
	});
});
