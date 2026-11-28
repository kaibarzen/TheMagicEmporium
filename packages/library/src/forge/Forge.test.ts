import { beforeAll, describe, expect, it } from "bun:test";
import accessoriesPack from "../../../../apps/core/public/packs/tme.accessories.json";
import armorPack from "../../../../apps/core/public/packs/tme.armor.json";
import consumablePack from "../../../../apps/core/public/packs/tme.consumable.json";
import miscPack from "../../../../apps/core/public/packs/tme.misc.json";
import scoresPack from "../../../../apps/core/public/packs/tme.scores.json";
import skillsPack from "../../../../apps/core/public/packs/tme.skills.json";
import weaponsPack from "../../../../apps/core/public/packs/tme.weapons.json";
import { Equipment } from "../item/equipment/equipment.types";
import { Rarity } from "../item/item.types";
import { registerPacks } from "../registry/registerPacks";
import { Forge } from "./Forge";

const template = (rarity: Rarity, theme: number): object => {
	return {
		identifier: `TEST.${rarity}`,
		rarity,
		weight: 100,
		slots: ["PRIMARY"],
		points: 1,
		luck: 0,
		gold: { min: 10, additional: 10, equipmentValueImpact: 0.5 },
		appearance: { modifierBackground: 0, theme },
	};
};

describe("Forge", () => {
	beforeAll(() => {
		// The forge reads the global registries, so this file registers its
		// own templates and theme instead of the shipped ones
		registerPacks([
			accessoriesPack,
			armorPack,
			consumablePack,
			miscPack,
			scoresPack,
			skillsPack,
			weaponsPack,
			{
				enabled: true,
				templates: [template(Rarity.Legendary, 1), template(Rarity.Common, 0)],
				themes: [
					{
						identifier: "TEST.FROZEN",
						application: { weight: 1024 },
						name: ["{rarity} Frozen {base}"],
						appearance: { effects: { embers: ["WISPS"] } },
					},
				],
			},
		]);
	});

	it("gives a themed item the theme's look and name", () => {
		// ARRANGE & ACT
		const item = Forge.random(
			Equipment.Longsword,
			Rarity.Legendary,
		).abstractItem;

		// ASSERT
		expect(item.theme).toBe("TEST.FROZEN");
		expect(item.appearance.effects?.embers).toBe("WISPS");
		expect(item.name).toStartWith("Legendary Frozen ");
	});

	it("leaves the item unthemed when the template never rolls a theme", () => {
		// ARRANGE & ACT
		const item = Forge.random(Equipment.Longsword, Rarity.Common).abstractItem;

		// ASSERT
		expect(item.theme).toBeNull();
		expect(item.appearance).toEqual({});
		expect(item.name).toStartWith("Common ");
	});
});
