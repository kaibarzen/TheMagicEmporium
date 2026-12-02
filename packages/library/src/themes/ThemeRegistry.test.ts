import { describe, expect, it } from "bun:test";
import { Rarity } from "../item/item.types";
import { ThemeRegistry } from "./ThemeRegistry";

const theme = (identifier: string, rarities: Rarity[]): object => {
	return {
		identifier,
		application: { weight: 1024, rarities },
		appearance: {},
	};
};

describe("ThemeRegistry", () => {
	it("only picks a theme that fits the item", () => {
		// ARRANGE
		const registry = new ThemeRegistry();
		registry.register(
			[
				theme("TEST.LEGENDARY", [Rarity.Legendary]),
				theme("TEST.COMMON", [Rarity.Common]),
			],
			true,
		);

		// ACT
		const picked = registry.pick([], Rarity.Common);

		// ASSERT
		expect(picked?.identifier).toBe("TEST.COMMON");
	});

	it("picks nothing when no theme fits", () => {
		// ARRANGE
		const registry = new ThemeRegistry();
		registry.register([theme("TEST.LEGENDARY", [Rarity.Legendary])], true);

		// ACT
		const picked = registry.pick([], Rarity.Common);

		// ASSERT
		expect(picked).toBeNull();
	});

	it("keeps the first theme when an identifier repeats", () => {
		// ARRANGE
		const registry = new ThemeRegistry();

		// ACT
		registry.register(
			[
				theme("TEST.SAME", [Rarity.Common]),
				theme("TEST.SAME", [Rarity.Legendary]),
			],
			true,
		);

		// ASSERT
		expect(registry.weighted).toHaveLength(1);
		expect(registry.mapped["TEST.SAME"]?.canApply([], Rarity.Common)).toBe(
			true,
		);
	});

	it("knows the themes of a disabled pack but never rolls them", () => {
		// ARRANGE
		const registry = new ThemeRegistry();

		// ACT
		registry.register([theme("TEST.OFF", [])], false);

		// ASSERT
		expect(registry.mapped["TEST.OFF"]).toBeDefined();
		expect(registry.pick([], Rarity.Rare)).toBeNull();
	});
	it("rejects a theme that names the artifact rarity", () => {
		// ARRANGE
		const registry = new ThemeRegistry();

		// ACT
		registry.register([theme("TEST.ARTIFACT", [Rarity.Artifact])], true);

		// ASSERT
		expect(registry.mapped["TEST.ARTIFACT"]).toBeUndefined();
	});

	it("never themes an artifact, even with a theme open to every rarity", () => {
		// ARRANGE
		const registry = new ThemeRegistry();
		registry.register([theme("TEST.ANY", [])], true);

		// ACT
		const picked = registry.pick([], Rarity.Artifact);

		// ASSERT
		expect(picked).toBeNull();
	});
});
