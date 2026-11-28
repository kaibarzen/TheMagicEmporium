import type { Rarity } from "../item/item.types";
import { logger } from "../logger";
import { pickWeighted } from "../misc/pickWeighted";
import {
	type Template,
	validateTemplate,
} from "../schemas/forge/template.schema";

export class TemplateRegistry {
	/** All templates mapped by their identifier, including disabled ones */
	public mapped: Record<string, Template> = {};

	/** Templates that have weight and can be rolled */
	public weighted: Template[] = [];

	/** Registers the template definitions of one pack */
	public register = (definitions: unknown[], enabled: boolean): void => {
		for (const definition of definitions) {
			this.load(definition, enabled);
		}
	};

	/**
	 * Loads a single template definition. A template from a disabled pack is
	 * kept for lookups but never rolled.
	 */
	public load = (definition: unknown, enabled: boolean): Template | null => {
		if (!validateTemplate(definition)) {
			logger.notification.gm.error(
				"Invalid template definition, skipping entry",
				{ definition, errors: validateTemplate.errors },
			);
			return null;
		}
		if (this.mapped[definition.identifier]) {
			logger.notification.gm.error(
				"Duplicate template identifier, skipping entry",
				{ identifier: definition.identifier },
			);
			return null;
		}
		const template: Template = enabled
			? definition
			: { ...definition, weight: 0 };
		this.mapped[template.identifier] = template;
		if (template.weight > 0) {
			this.weighted.push(template);
		}
		return template;
	};

	/**
	 * Picks a template by weight, optionally only among one rarity. Returns a
	 * copy, so the forge can adjust it without touching the registered one.
	 * Returns null when no template can roll.
	 */
	public pick = (rarity?: Rarity): Template | null => {
		const pool =
			rarity === undefined
				? this.weighted
				: this.weighted.filter((template) => template.rarity === rarity);
		const template = pickWeighted(pool, (entry) => entry.weight);
		if (template === null) {
			return null;
		}
		return structuredClone(template);
	};
}

export const templateRegistry = new TemplateRegistry();
