import { templateRegistry } from "../forge/TemplateRegistry";
import { themeRegistry } from "../themes/ThemeRegistry";
import { registry } from "./Registry";

/**
 * The content of a pack file. Every list is optional, so a pack can ship
 * only modifiers, only themes, only templates or any mix of them.
 */
export interface PackContent {
	enabled: boolean;
	modifiers?: unknown[];
	themes?: unknown[];
	templates?: unknown[];
}

/** Registers the modifiers, themes and templates of every pack */
export const registerPacks = (packs: PackContent[]): void => {
	for (const pack of packs) {
		registry.register(pack.modifiers ?? [], pack.enabled);
		themeRegistry.register(pack.themes ?? [], pack.enabled);
		templateRegistry.register(pack.templates ?? [], pack.enabled);
	}
};
