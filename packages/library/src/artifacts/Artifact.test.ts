import { describe, expect, it } from "bun:test";
import { Equipment } from "../item/equipment/equipment.types";
import { Rarity } from "../item/item.types";
import { Tag } from "../item/tag.types";
import { Registry } from "../registry/Registry";
import { Artifact } from "./Artifact";

interface TestModifierOptions {
	restriction?: string;
	weight?: number;
	whitelistedBy?: string[];
	applies?: string[];
}

/** A minimal modifier definition with two breakpoints, at 0 and 0.5 */
const testModifier = (
	identifier: string,
	options: TestModifierOptions = {},
): object => {
	return {
		identifier,
		type: "INDEPENDENT",
		application: {
			weight: options.weight ?? 1024,
			restriction: options.restriction ?? "PRIMARY",
			whitelistedBy: options.whitelistedBy ?? [],
			blacklistedBy: [],
			applies: options.applies ?? [],
		},
		breakpoints: [
			{ min: 0, flavor: { title: `${identifier} low`, description: "Low" } },
			{
				min: 0.5,
				flavor: { title: `${identifier} high`, description: "High" },
			},
		],
	};
};

/** A registry holding only the given modifiers */
const registryOf = (...definitions: object[]): Registry => {
	const registry = new Registry();
	registry.register(definitions, true);
	return registry;
};

/** An artifact definition: a relic with the given modifier entries */
const artifactDefinition = (
	modifiers: object[],
	overrides: Record<string, unknown> = {},
): Record<string, unknown> => {
	return {
		identifier: "TEST.ARTIFACT",
		name: "The Test Relic",
		base: { equipment: "RELIC" },
		currency: 900,
		lore: "Made for tests.",
		modifiers,
		...overrides,
	};
};

const fixed = (
	identifier: string,
	slot: string,
	value: number,
): Record<string, unknown> => {
	return {
		type: "FIXED",
		slot,
		identifier,
		float: { type: "SET", value },
	};
};

const createArtifact = (definition: unknown): Artifact => {
	const artifact = Artifact.create(definition);
	if (artifact === null) {
		throw new Error("Test artifact definition is invalid");
	}
	return artifact;
};

describe("Artifact", () => {
	it("forges the same name, rarity, base, gold and lore every time", () => {
		// ARRANGE
		const artifact = createArtifact(artifactDefinition([]));
		const registry = registryOf();

		// ACT
		const items = [artifact.forge(registry), artifact.forge(registry)].map(
			(process) => process.abstractItem,
		);

		// ASSERT
		for (const item of items) {
			expect(item.name).toBe("The Test Relic");
			expect(item.rarity).toBe(Rarity.Artifact);
			expect(item.base).toBe(Equipment.Relic);
			expect(item.currency).toBe(900);
			expect(item.lore).toBe("Made for tests.");
			expect(item.artifact).toBe("TEST.ARTIFACT");
		}
	});

	it("keeps a SET float exact", () => {
		// ARRANGE
		const artifact = createArtifact(
			artifactDefinition([fixed("TEST.ALPHA", "PRIMARY", 0.42)]),
		);

		// ACT
		const item = artifact.forge(
			registryOf(testModifier("TEST.ALPHA")),
		).abstractItem;

		// ASSERT
		expect(item.primary[0].float).toBe(0.42);
	});

	it("rolls a RANDOM float between 0 and 1", () => {
		// ARRANGE
		const artifact = createArtifact(
			artifactDefinition([
				{
					type: "FIXED",
					slot: "PRIMARY",
					identifier: "TEST.ALPHA",
					float: { type: "RANDOM", luck: 2 },
				},
			]),
		);
		const registry = registryOf(testModifier("TEST.ALPHA"));

		// ACT
		const floats = Array.from(
			{ length: 50 },
			() => artifact.forge(registry).abstractItem.primary[0].float,
		);

		// ASSERT
		for (const float of floats) {
			expect(float).toBeGreaterThanOrEqual(0);
			expect(float).toBeLessThan(1);
		}
	});

	it("places a FIXED modifier in its slot whatever its own restriction", () => {
		// ARRANGE
		const artifact = createArtifact(
			artifactDefinition([fixed("TEST.SECONDARY", "PRIMARY", 1)]),
		);
		const registry = registryOf(
			testModifier("TEST.SECONDARY", { restriction: "SECONDARY" }),
		);

		// ACT
		const item = artifact.forge(registry).abstractItem;

		// ASSERT
		expect(item.primary.map((applied) => applied.modifier.identifier)).toEqual([
			"TEST.SECONDARY",
		]);
		expect(item.secondary).toEqual([]);
	});

	it("picks POOL modifiers only from its list, weight-0 ones included", () => {
		// ARRANGE
		const artifact = createArtifact(
			artifactDefinition([
				{
					type: "POOL",
					slot: "TERTIARY",
					pool: ["TEST.HIDDEN"],
					float: { type: "SET", value: 1 },
				},
			]),
		);
		const registry = registryOf(
			testModifier("TEST.HIDDEN", { weight: 0 }),
			testModifier("TEST.COMMON", { restriction: "TERTIARY" }),
		);

		// ACT
		const item = artifact.forge(registry).abstractItem;

		// ASSERT
		expect(item.tertiary[0].modifier.identifier).toBe("TEST.HIDDEN");
	});

	it("never picks a POOL modifier that is on the item already", () => {
		// ARRANGE
		const artifact = createArtifact(
			artifactDefinition([
				{
					type: "POOL",
					slot: "PRIMARY",
					pool: ["TEST.ALPHA", "TEST.BETA"],
					float: { type: "SET", value: 1 },
				},
				fixed("TEST.ALPHA", "PRIMARY", 1),
			]),
		);
		const registry = registryOf(
			testModifier("TEST.ALPHA"),
			testModifier("TEST.BETA"),
		);

		// ACT
		const items = Array.from(
			{ length: 20 },
			() => artifact.forge(registry).abstractItem,
		);

		// ASSERT
		for (const item of items) {
			expect(
				item.primary.map((applied) => applied.modifier.identifier),
			).toEqual(["TEST.ALPHA", "TEST.BETA"]);
		}
	});

	it("draws RANDOM modifiers of the listed restrictions into its slot", () => {
		// ARRANGE
		const artifact = createArtifact(
			artifactDefinition([
				{
					type: "RANDOM",
					slot: "PRIMARY",
					restrictions: ["SECONDARY"],
					float: { type: "SET", value: 1 },
				},
			]),
		);
		const registry = registryOf(
			testModifier("TEST.PRIMARY"),
			testModifier("TEST.SECONDARY", { restriction: "SECONDARY" }),
		);

		// ACT
		const item = artifact.forge(registry).abstractItem;

		// ASSERT
		expect(item.primary.map((applied) => applied.modifier.identifier)).toEqual([
			"TEST.SECONDARY",
		]);
	});

	it("lets a RANDOM draw count its extra tags as the item's", () => {
		// ARRANGE
		const entry = (tags: string[]): object => {
			return {
				type: "RANDOM",
				slot: "PRIMARY",
				tags,
				float: { type: "SET", value: 1 },
			};
		};
		const registry = registryOf(
			testModifier("TEST.MELEE", { whitelistedBy: [Tag.WeaponMelee] }),
		);

		// ACT
		const tagged = createArtifact(
			artifactDefinition([entry([Tag.WeaponMelee])]),
		).forge(registry).abstractItem;
		const untagged = createArtifact(artifactDefinition([entry([])])).forge(
			registry,
		).abstractItem;

		// ASSERT
		expect(tagged.primary[0].modifier.identifier).toBe("TEST.MELEE");
		expect(untagged.primary[0].modifier.identifier).toBe("INTERNAL_EXHAUSTED");
	});

	it("draws only modifiers whitelisted by the RANDOM entry's whitelistedBy", () => {
		// ARRANGE
		const artifact = createArtifact(
			artifactDefinition(
				[
					{
						type: "RANDOM",
						slot: "PRIMARY",
						whitelistedBy: [Tag.Weapon, Tag.WeaponMelee],
						float: { type: "SET", value: 1 },
					},
				],
				{ base: { equipment: "GREATSWORD" } },
			),
		);
		const registry = registryOf(
			testModifier("TEST.ANY_ITEM", { weight: 1_000_000 }),
			testModifier("TEST.WEAPON", { whitelistedBy: [Tag.Weapon], weight: 1 }),
		);

		// ACT
		const item = artifact.forge(registry).abstractItem;

		// ASSERT
		expect(item.primary[0].modifier.identifier).toBe("TEST.WEAPON");
	});

	it("lets the tags of FIXED modifiers decide what RANDOM may draw", () => {
		// ARRANGE
		const artifact = createArtifact(
			artifactDefinition([
				{
					type: "RANDOM",
					slot: "PRIMARY",
					float: { type: "SET", value: 1 },
				},
				fixed("TEST.SHARPENER", "SECONDARY", 1),
			]),
		);
		const registry = registryOf(
			testModifier("TEST.SHARPENER", {
				restriction: "SECONDARY",
				applies: [Tag.WeaponMelee],
			}),
			testModifier("TEST.MELEE", { whitelistedBy: [Tag.WeaponMelee] }),
		);

		// ACT
		const item = artifact.forge(registry).abstractItem;

		// ASSERT
		expect(item.primary[0].modifier.identifier).toBe("TEST.MELEE");
	});

	it("never rolls a theme", () => {
		// ARRANGE
		const artifact = createArtifact(artifactDefinition([]));

		// ACT
		const item = artifact.forge(registryOf()).abstractItem;

		// ASSERT
		expect(item.theme).toBeNull();
		expect(item.appearance).toEqual({});
	});

	it("takes its preset appearance with module paths expanded", () => {
		// ARRANGE
		const artifact = createArtifact(
			artifactDefinition([], {
				appearance: {
					colors: { accent: ["#ff0000", "#00ff00"] },
					background: {
						image: "{backgroundPath}/ash.jpg",
						top: { image: "NONE" },
					},
					effects: { embers: "FIRE" },
				},
			}),
		);

		// ACT
		const item = artifact.forge(registryOf()).abstractItem;

		// ASSERT
		expect(item.appearance).toEqual({
			colors: { accent: ["#ff0000", "#00ff00"] },
			background: {
				image: "modules/the-magic-emporium/backgrounds/ash.jpg",
				top: { image: "NONE" },
			},
			effects: { embers: "FIRE" },
		});
	});

	it("overrides the base's gold, image and tags", () => {
		// ARRANGE
		const artifact = createArtifact(
			artifactDefinition([], {
				base: {
					equipment: "GREATSWORD",
					value: 500,
					icon: "artifacts/pyre.png",
					tags: [Tag.Accessory],
				},
			}),
		);

		// ACT
		const process = artifact.forge(registryOf());
		const base = process.abstractItem.getBaseDetail();

		// ASSERT
		expect(base.value).toBe(500);
		expect(process.abstractItem.getImage()).toBe(
			"modules/the-magic-emporium/icons/artifacts/pyre.png",
		);
		expect(process.tags).toEqual([Tag.Accessory]);
	});

	it("keeps the preset's damage die and activities when only the dice count changes", () => {
		// ARRANGE
		const artifact = createArtifact(
			artifactDefinition([], {
				base: {
					equipment: "GREATSWORD",
					foundry: { system: { damage: { base: { number: 3 } } } },
				},
			}),
		);

		// ACT
		const base = artifact.forge(registryOf()).abstractItem.getBaseDetail();

		// ASSERT
		expect(base.foundry.system.damage?.base).toEqual({
			number: 3,
			denomination: 6,
			bonus: 0,
			types: ["slashing"],
		});
		expect(base.foundry.activities).toEqual([
			{ type: "attack", sort: -100000 },
		]);
	});

	it("rejects a float written as a bare number", () => {
		// ARRANGE
		const definition = artifactDefinition([
			{ type: "FIXED", slot: "PRIMARY", identifier: "TEST.ALPHA", float: 1 },
		]);

		// ACT
		const artifact = Artifact.create(definition);

		// ASSERT
		expect(artifact).toBeNull();
	});

	it("rejects an appearance value the card does not know", () => {
		// ARRANGE
		const definition = artifactDefinition([], {
			appearance: { effects: { embers: "GLITTER" } },
		});

		// ACT
		const artifact = Artifact.create(definition);

		// ASSERT
		expect(artifact).toBeNull();
	});

	it("adds a FIXED modifier once per entry when it is listed more than once", () => {
		// ARRANGE
		const artifact = createArtifact(
			artifactDefinition([
				fixed("TEST.ALPHA", "TERTIARY", 1),
				fixed("TEST.ALPHA", "TERTIARY", 1),
				fixed("TEST.ALPHA", "TERTIARY", 1),
			]),
		);

		// ACT
		const item = artifact.forge(
			registryOf(testModifier("TEST.ALPHA", { restriction: "TERTIARY" })),
		).abstractItem;

		// ASSERT
		expect(item.tertiary.map((applied) => applied.modifier.identifier)).toEqual(
			["TEST.ALPHA", "TEST.ALPHA", "TEST.ALPHA"],
		);
	});

	it("reports and refuses to forge a modifier no pack defines", () => {
		// ARRANGE
		const artifact = createArtifact(
			artifactDefinition([fixed("TEST.MISSING", "PRIMARY", 1)]),
		);
		const registry = registryOf();

		// ACT
		const missing = artifact.missingReferences(registry);

		// ASSERT
		expect(missing).toEqual(["TEST.MISSING"]);
		expect(() => artifact.forge(registry)).toThrow();
	});
});
