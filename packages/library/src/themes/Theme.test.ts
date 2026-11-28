import { afterEach, describe, expect, it, spyOn } from "bun:test";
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

	it("keeps the default name without name patterns", () => {
		// ARRANGE
		const theme = createTheme();

		// ACT
		const pattern = theme.rollNamePattern();

		// ASSERT
		expect(pattern).toBeNull();
	});
});
