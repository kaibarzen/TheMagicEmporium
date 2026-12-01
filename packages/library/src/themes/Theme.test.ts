import { afterEach, describe, expect, it, spyOn } from "bun:test";
import { AbstractItem } from "../item/AbstractItem";
import { Rarity } from "../item/item.types";
import { Tag } from "../item/tag.types";
import { Theme } from "./Theme";

const definition = (overrides: object = {}): object => {
	return {
		identifier: "TEST.THEME",
		application: { weight: 1024 },
		appearance: {},
		...overrides,
	};
};

const createTheme = (overrides: object = {}): Theme => {
	const theme = Theme.create(definition(overrides), true);
	if (theme === null) {
		throw new Error("Test theme definition is invalid");
	}
	return theme;
};

describe("Theme", () => {
	afterEach(() => {
		spyOn(Math, "random").mockRestore();
	});

	it("rejects a value the appearance does not know", () => {
		// ARRANGE
		const invalid = definition({
			appearance: { effects: { embers: ["LAVA"] } },
		});

		// ACT
		const theme = Theme.create(invalid, true);

		// ASSERT
		expect(theme).toBeNull();
	});

	it("rejects a single value where a pool is expected", () => {
		// ARRANGE
		const invalid = definition({ appearance: { corners: "ORNATE" } });

		// ACT
		const theme = Theme.create(invalid, true);

		// ASSERT
		expect(theme).toBeNull();
	});

	it("rejects colours, which stay with the rarity", () => {
		// ARRANGE
		const invalid = definition({
			appearance: { colors: { accent: ["#ff6a2b"] } },
		});

		// ACT
		const theme = Theme.create(invalid, true);

		// ASSERT
		expect(theme).toBeNull();
	});

	it("never rolls when its pack is disabled", () => {
		// ARRANGE & ACT
		const theme = Theme.create(definition(), false);

		// ASSERT
		expect(theme?.application.weight).toBe(0);
	});

	it("only applies to its rarities", () => {
		// ARRANGE
		const theme = createTheme({
			application: { weight: 1024, rarities: [Rarity.Legendary] },
		});

		// ACT
		const onRare = theme.canApply([], Rarity.Rare);
		const onLegendary = theme.canApply([], Rarity.Legendary);

		// ASSERT
		expect(onRare).toBe(false);
		expect(onLegendary).toBe(true);
	});

	it("needs one of its whitelisted tags and none of its blacklisted ones", () => {
		// ARRANGE
		const theme = createTheme({
			application: {
				weight: 1024,
				whitelistedBy: [Tag.Weapon],
				blacklistedBy: [Tag.WeaponRanged],
			},
		});

		// ACT
		const onArmor = theme.canApply([Tag.Armor], Rarity.Rare);
		const onSword = theme.canApply([Tag.Weapon, Tag.WeaponMelee], Rarity.Rare);
		const onBow = theme.canApply([Tag.Weapon, Tag.WeaponRanged], Rarity.Rare);

		// ASSERT
		expect(onArmor).toBe(false);
		expect(onSword).toBe(true);
		expect(onBow).toBe(false);
	});

	it("picks one value from every pool", () => {
		// ARRANGE
		const theme = createTheme({
			appearance: {
				corners: ["ORNATE", "DIAMOND"],
				effects: { embers: ["FIRE", "GOLDEN"] },
			},
		});
		spyOn(Math, "random").mockReturnValue(0.9);

		// ACT
		const appearance = theme.rollAppearance();

		// ASSERT
		expect(appearance).toEqual({
			corners: "DIAMOND",
			effects: { embers: "GOLDEN" },
		});
	});

	it("leaves a field out when it picks null", () => {
		// ARRANGE
		const theme = createTheme({
			appearance: { effects: { smoke: [null] } },
		});

		// ACT
		const appearance = theme.rollAppearance();

		// ASSERT
		expect(appearance).toEqual({});
	});

	it("points {backgroundPath} at the module's backgrounds", () => {
		// ARRANGE
		const theme = createTheme({
			appearance: { background: { image: ["{backgroundPath}/cave.jpg"] } },
		});

		// ACT
		const appearance = theme.rollAppearance();

		// ASSERT
		expect(appearance.background?.image).toEndWith("/backgrounds/cave.jpg");
		expect(appearance.background?.image).not.toContain("{backgroundPath}");
	});

	it("frames the item icon with a frame from its pool", () => {
		// ARRANGE
		const theme = createTheme({
			appearance: {
				icon: { frame: ["{backgroundPath}/themes/test/testFrame.png"] },
			},
		});

		// ACT
		const appearance = theme.rollAppearance();

		// ASSERT
		expect(appearance.icon?.frame).toEndWith(
			"/backgrounds/themes/test/testFrame.png",
		);
	});

	it("shows a top edge and turns the bottom edge off", () => {
		// ARRANGE
		const theme = createTheme({
			appearance: {
				background: {
					edge: [
						{ side: "TOP", image: "{backgroundPath}/roots.png" },
						{ side: "BOTTOM", image: "{backgroundPath}/rubble.png" },
					],
				},
			},
		});
		spyOn(Math, "random").mockReturnValue(0);

		// ACT
		const appearance = theme.rollAppearance();

		// ASSERT
		expect(appearance.background?.top?.image).toEndWith(
			"/backgrounds/roots.png",
		);
		expect(appearance.background?.bottom).toEqual({ image: "NONE" });
	});

	it("shows a bottom edge and turns the top edge off", () => {
		// ARRANGE
		const theme = createTheme({
			appearance: {
				background: {
					edge: [
						{ side: "TOP", image: "{backgroundPath}/roots.png" },
						{
							side: "BOTTOM",
							image: "{backgroundPath}/rubble.png",
							blur: "MEDIUM",
						},
					],
				},
			},
		});
		spyOn(Math, "random").mockReturnValue(0.9);

		// ACT
		const appearance = theme.rollAppearance();

		// ASSERT
		expect(appearance.background?.top).toEqual({ image: "NONE" });
		expect(appearance.background?.bottom?.image).toEndWith(
			"/backgrounds/rubble.png",
		);
		expect(appearance.background?.bottom?.blur).toBe("MEDIUM");
	});

	it("turns both edges off when it picks null", () => {
		// ARRANGE
		const theme = createTheme({
			appearance: { background: { edge: [null] } },
		});

		// ACT
		const appearance = theme.rollAppearance();

		// ASSERT
		expect(appearance).toEqual({
			background: { top: { image: "NONE" }, bottom: { image: "NONE" } },
		});
	});

	it("leaves the item's edges alone without an edge pool", () => {
		// ARRANGE
		const theme = createTheme({
			appearance: { background: { image: ["{backgroundPath}/cave.jpg"] } },
		});

		// ACT
		const appearance = theme.rollAppearance();

		// ASSERT
		expect(appearance.background?.top).toBeUndefined();
		expect(appearance.background?.bottom).toBeUndefined();
	});

	it("rejects NONE in the edge pool", () => {
		// ARRANGE
		const invalid = definition({
			appearance: { background: { edge: ["NONE"] } },
		});

		// ACT
		const theme = Theme.create(invalid, true);

		// ASSERT
		expect(theme).toBeNull();
	});

	it("rolls the background image alongside the edge", () => {
		// ARRANGE
		const theme = createTheme({
			appearance: {
				background: {
					image: ["{backgroundPath}/cave.jpg"],
					edge: [{ side: "TOP", image: "{backgroundPath}/roots.png" }],
				},
			},
		});

		// ACT
		const appearance = theme.rollAppearance();

		// ASSERT
		expect(appearance.background?.image).toEndWith("/backgrounds/cave.jpg");
		expect(appearance.background?.top?.image).toEndWith(
			"/backgrounds/roots.png",
		);
	});

	it("rolls sprites as one whole value with their images in the module", () => {
		// ARRANGE
		const theme = createTheme({
			appearance: {
				effects: {
					sprites: [
						{
							motion: "CRAWL",
							images: ["{backgroundPath}/themes/test/bug.png"],
							size: "TINY",
						},
					],
				},
			},
		});

		// ACT
		const appearance = theme.rollAppearance();

		// ASSERT
		const sprites = appearance.effects?.sprites;
		if (typeof sprites !== "object") {
			throw new Error("Expected rolled sprites");
		}
		expect(sprites.motion).toBe("CRAWL");
		expect(sprites.size).toBe("TINY");
		expect(sprites.images[0]).toEndWith("/backgrounds/themes/test/bug.png");
	});

	it("rolls NONE from a sprites pool", () => {
		// ARRANGE
		const theme = createTheme({
			appearance: { effects: { sprites: ["NONE"] } },
		});

		// ACT
		const appearance = theme.rollAppearance();

		// ASSERT
		expect(appearance.effects?.sprites).toBe("NONE");
	});

	it("rejects sprites that move in a way the card does not know", () => {
		// ARRANGE
		const invalid = definition({
			appearance: {
				effects: { sprites: [{ motion: "TELEPORT", images: ["bug.png"] }] },
			},
		});

		// ACT
		const theme = Theme.create(invalid, true);

		// ASSERT
		expect(theme).toBeNull();
	});

	it("rejects sprites that flap in a way the card does not know", () => {
		// ARRANGE
		const invalid = definition({
			appearance: {
				effects: {
					sprites: [{ motion: "WANDER", images: ["moth.png"], flap: "SPIN" }],
				},
			},
		});

		// ACT
		const theme = Theme.create(invalid, true);

		// ASSERT
		expect(theme).toBeNull();
	});

	it("rejects sprites without images", () => {
		// ARRANGE
		const invalid = definition({
			appearance: { effects: { sprites: [{ motion: "FALL", images: [] }] } },
		});

		// ACT
		const theme = Theme.create(invalid, true);

		// ASSERT
		expect(theme).toBeNull();
	});

	it("replaces the item's sprites whole instead of mixing them", () => {
		// ARRANGE
		const theme = createTheme({
			appearance: {
				effects: { sprites: [{ motion: "CRAWL", images: ["bug.png"] }] },
			},
		});
		const item = new AbstractItem();
		item.appearance = {
			effects: {
				sprites: { motion: "FALL", images: ["petal.png"], size: "LARGE" },
			},
		};

		// ACT
		theme.applyTo(item);

		// ASSERT
		expect(item.appearance.effects?.sprites).toEqual({
			motion: "CRAWL",
			images: ["bug.png"],
		});
	});

	it("keeps the item's fields the theme leaves alone", () => {
		// ARRANGE
		const theme = createTheme({
			appearance: { effects: { embers: ["FIRE"] } },
		});
		const item = new AbstractItem();
		item.appearance = {
			background: { image: "cave.jpg" },
			effects: { smoke: "BLACK" },
		};

		// ACT
		theme.applyTo(item);

		// ASSERT
		expect(item.appearance).toEqual({
			background: { image: "cave.jpg" },
			effects: { smoke: "BLACK", embers: "FIRE" },
		});
	});

	it("rejects a theme that sets the top and bottom edges separately", () => {
		// ARRANGE
		const invalid = definition({
			appearance: {
				background: {
					top: { image: ["{backgroundPath}/roots.png"] },
					bottom: { image: ["{backgroundPath}/rubble.png"] },
				},
			},
		});

		// ACT
		const theme = Theme.create(invalid, true);

		// ASSERT
		expect(theme).toBeNull();
	});

	it("keeps the default name without name patterns", () => {
		// ARRANGE
		const theme = createTheme();

		// ACT
		const pattern = theme.rollNamePattern();

		// ASSERT
		expect(pattern).toBeNull();
	});

	it("describes the item with a description from its pool", () => {
		// ARRANGE
		const theme = createTheme({
			description: ["Warm to the touch.", "Smells faintly of smoke."],
		});
		const item = new AbstractItem();
		spyOn(Math, "random").mockReturnValue(0.9);

		// ACT
		theme.applyTo(item);

		// ASSERT
		expect(item.description).toBe("Smells faintly of smoke.");
	});

	it("keeps the item's own description when it picks null", () => {
		// ARRANGE
		const theme = createTheme({ description: [null] });
		const item = new AbstractItem();
		item.description = "Glows gently.";

		// ACT
		theme.applyTo(item);

		// ASSERT
		expect(item.description).toBe("Glows gently.");
	});

	it("leaves the description alone without descriptions", () => {
		// ARRANGE
		const theme = createTheme();
		const item = new AbstractItem();

		// ACT
		theme.applyTo(item);

		// ASSERT
		expect(item.description).toBeNull();
	});

	it("never touches the lore", () => {
		// ARRANGE
		const theme = createTheme({ description: ["Warm to the touch."] });
		const item = new AbstractItem();
		item.lore = "Carried by Captain Maren until the Gull went down.";

		// ACT
		theme.applyTo(item);

		// ASSERT
		expect(item.lore).toBe(
			"Carried by Captain Maren until the Gull went down.",
		);
	});

	it("rejects a single description where a pool is expected", () => {
		// ARRANGE
		const invalid = definition({ description: "Warm to the touch." });

		// ACT
		const theme = Theme.create(invalid, true);

		// ASSERT
		expect(theme).toBeNull();
	});
});
