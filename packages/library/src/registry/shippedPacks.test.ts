import { describe, expect, it } from "bun:test";
import accessoriesPack from "../../../../apps/core/public/packs/tme.accessories.json";
import armorPack from "../../../../apps/core/public/packs/tme.armor.json";
import artifactModifiersPack from "../../../../apps/core/public/packs/tme.artifactModifiers.json";
import artifactsPack from "../../../../apps/core/public/packs/tme.artifacts.json";
import consumablePack from "../../../../apps/core/public/packs/tme.consumable.json";
import miscPack from "../../../../apps/core/public/packs/tme.misc.json";
import scoresPack from "../../../../apps/core/public/packs/tme.scores.json";
import skillsPack from "../../../../apps/core/public/packs/tme.skills.json";
import templatesPack from "../../../../apps/core/public/packs/tme.templates.json";
import themesPack from "../../../../apps/core/public/packs/tme.themes.json";
import weaponsPack from "../../../../apps/core/public/packs/tme.weapons.json";
import { ArtifactRegistry } from "../artifacts/ArtifactRegistry";
import { TemplateRegistry } from "../forge/TemplateRegistry";
import { Rarity } from "../item/item.types";
import { ThemeRegistry } from "../themes/ThemeRegistry";
import { Registry } from "./Registry";

describe("shipped packs", () => {
	it("loads every built-in theme", () => {
		// ARRANGE
		const registry = new ThemeRegistry();

		// ACT
		registry.register(themesPack.themes, true);

		// ASSERT
		expect(Object.keys(registry.mapped)).toHaveLength(themesPack.themes.length);
	});

	it("loads every built-in template", () => {
		// ARRANGE
		const registry = new TemplateRegistry();

		// ACT
		registry.register(templatesPack.templates, true);

		// ASSERT
		expect(Object.keys(registry.mapped)).toHaveLength(
			templatesPack.templates.length,
		);
	});
	it("loads every built-in artifact, naming only modifiers that exist", () => {
		// ARRANGE
		const modifiers = new Registry();
		for (const pack of [
			accessoriesPack,
			armorPack,
			artifactModifiersPack,
			consumablePack,
			miscPack,
			scoresPack,
			skillsPack,
			weaponsPack,
		]) {
			modifiers.register(pack.modifiers, true);
		}
		const artifacts = new ArtifactRegistry();

		// ACT
		artifacts.register(artifactsPack.artifacts, true);

		// ASSERT
		const loaded = Object.values(artifacts.mapped);
		expect(loaded).toHaveLength(artifactsPack.artifacts.length);
		for (const artifact of loaded) {
			expect(artifact.missingReferences(modifiers)).toEqual([]);
			expect(artifact.forge(modifiers).abstractItem.rarity).toBe(
				Rarity.Artifact,
			);
		}
	});

	it("keeps every artifact modifier out of random rolls", () => {
		// ARRANGE & ACT
		const weights = artifactModifiersPack.modifiers.map(
			(modifier) => modifier.application.weight,
		);

		// ASSERT
		expect(weights.every((weight) => weight === 0)).toBe(true);
	});
});
