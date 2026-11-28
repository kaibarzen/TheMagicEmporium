import { describe, expect, it } from "bun:test";
import templatesPack from "../../../../apps/core/public/packs/tme.templates.json";
import themesPack from "../../../../apps/core/public/packs/tme.themes.json";
import { TemplateRegistry } from "../forge/TemplateRegistry";
import { ThemeRegistry } from "../themes/ThemeRegistry";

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
});
