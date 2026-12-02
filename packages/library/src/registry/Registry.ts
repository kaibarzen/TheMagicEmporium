import { logger } from "../logger";
import { IndependentModifier } from "../modifiers/blueprints/IndependentModifier";
import { LinearModifier } from "../modifiers/blueprints/LinearModifier";
import { TieredModifier } from "../modifiers/blueprints/TieredModifier";
import { UniqueModifier } from "../modifiers/blueprints/UniqueModifier";
import { ExhaustedModifier } from "../modifiers/internal/Exhausted";
import { NonExistingModifier } from "../modifiers/internal/NonExisting";
import type { Modifier, ModifierFactory } from "../modifiers/Modifier";
import {
	ModifierType,
	validateModifierTypeSchema,
} from "../modifiers/modifier.schema";

const factoryMap: Record<ModifierType, ModifierFactory> = {
	[ModifierType.Unique]: UniqueModifier.create,
	[ModifierType.Linear]: LinearModifier.create,
	[ModifierType.Independent]: IndependentModifier.create,
	[ModifierType.Tiered]: TieredModifier.create,
};

export class Registry {
	/**
	 * Modifiers that have weight and can be drawn
	 */
	public weighted: Modifier[] = [];

	/**
	 * All modifiers mapped by their identifier
	 */
	public mapped: { [key: string]: Modifier } = {
		INTERNAL_EXHAUSTED: new ExhaustedModifier(),
		INTERNAL_NON_EXISTING: new NonExistingModifier(),
	};

	/** Registers the modifier definitions of one pack */
	public register = (definitions: unknown[], enabled: boolean): void => {
		for (const definition of definitions) {
			this.loadModifier(definition, enabled);
		}
	};

	/**
	 * Load a specific modifier into the registry
	 * @param definition
	 * @param enabled
	 */
	public loadModifier = (
		definition: unknown,
		enabled: boolean,
	): Modifier | null => {
		if (!validateModifierTypeSchema(definition)) {
			logger.notification.gm.error("Invalid modifier type, skipping entry", {
				errors: validateModifierTypeSchema.errors,
			});
			return null;
		}

		const modifier = factoryMap[definition.type]({ definition, enabled });

		if (!modifier) {
			return null;
		}

		if (this.mapped[modifier.identifier]) {
			logger.notification.gm.error(
				"Duplicate modifier identifier, skipping entry",
				{ identifier: modifier.identifier },
			);
			return null;
		}
		this.mapped[modifier.identifier] = modifier;

		if (modifier.application.weight > 0) {
			this.weighted.push(modifier);
		}

		return modifier;
	};

	/** The modifier with this identifier, or INTERNAL_NON_EXISTING when none is registered */
	public get = (identifier: string): Modifier => {
		if (this.mapped[identifier]) {
			return this.mapped[identifier];
		}
		logger.notification.all.error(
			`No modifier found with identifier ${identifier}`,
		);
		return this.mapped["INTERNAL_NON_EXISTING"];
	};
}

export const registry = new Registry();
