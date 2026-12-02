import { drawModifier } from "../forge/drawModifier";
import { ForgeProcess } from "../forge/ForgeProcess";
import { Rarity } from "../item/item.types";
import { logger } from "../logger";
import { expandPaths } from "../misc/expandPaths";
import { pickRandom } from "../misc/pickRandom";
import { rollFloat } from "../misc/rollFloat";
import type { Modifier } from "../modifiers/Modifier";
import type { Registry } from "../registry/Registry";
import {
	type ArtifactBase,
	type ArtifactModifier,
	ArtifactModifierType,
	type ArtifactSchema,
	type FixedArtifactModifier,
	type FloatSpec,
	FloatSpecType,
	type PoolArtifactModifier,
	type RandomArtifactModifier,
	validateArtifact,
} from "../schemas/artifacts/artifact.schema";
import {
	type BaseOverride,
	validateBaseOverride,
} from "../schemas/item/baseOverride.schema";

/**
 * A one-of-a-kind item defined in a pack. It always forges with the same
 * name, base, lore and look; only the floats and modifiers its definition
 * leaves open vary. A forged artifact stores every modifier definition, so
 * it never needs its pack again.
 */
export class Artifact {
	public readonly identifier: string;
	private readonly definition: ArtifactSchema;

	/**
	 * Validates an artifact definition. Returns null, and tells the GM, when it
	 * is invalid or adds the same FIXED modifier twice.
	 */
	public static create = (definition: unknown): Artifact | null => {
		if (!validateArtifact(definition)) {
			logger.notification.gm.error(
				"Invalid artifact definition, skipping entry",
				{ definition, errors: validateArtifact.errors },
			);
			return null;
		}
		const fixed = definition.modifiers
			.filter(isFixed)
			.map((entry: FixedArtifactModifier): string => entry.identifier);
		if (new Set(fixed).size !== fixed.length) {
			logger.notification.gm.error(
				"Artifact adds the same FIXED modifier twice, skipping entry",
				{ identifier: definition.identifier },
			);
			return null;
		}
		return new Artifact(definition);
	};

	private constructor(definition: ArtifactSchema) {
		this.identifier = definition.identifier;
		this.definition = definition;
	}

	/**
	 * Forges the artifact with the modifiers of the registry: FIXED first,
	 * then POOL and RANDOM in the order written, so the draws see the tags the
	 * fixed modifiers apply. Throws, and tells the GM, when it names a
	 * modifier the registry does not define.
	 */
	public forge = (modifiers: Registry): ForgeProcess => {
		const definition = this.definition;
		const process = new ForgeProcess();
		const item = process.abstractItem;

		process.setBase(definition.base.equipment, toBaseOverride(definition.base));
		process.addTags(definition.tags);
		process.setRarity(Rarity.Artifact);

		item.name = definition.name;
		item.currency = definition.currency;
		item.description = definition.description;
		item.lore = definition.lore;
		item.artifact = definition.identifier;
		item.appearance = expandPaths(definition.appearance);

		const ordered = [
			...definition.modifiers.filter(isFixed),
			...definition.modifiers.filter(
				(entry: ArtifactModifier): boolean => !isFixed(entry),
			),
		];
		for (const entry of ordered) {
			const modifier = this.resolveModifier(modifiers, process, entry);
			process.addModifier(entry.slot, modifier, resolveFloat(entry.float));
		}

		return process;
	};

	/** Identifiers this artifact names that the registry does not define */
	public missingReferences = (modifiers: Registry): string[] => {
		return this.definition.modifiers
			.flatMap(referencedIdentifiers)
			.filter((identifier: string): boolean => !modifiers.mapped[identifier]);
	};

	private resolveModifier = (
		modifiers: Registry,
		process: ForgeProcess,
		entry: ArtifactModifier,
	): Modifier => {
		switch (entry.type) {
			case ArtifactModifierType.Fixed:
				return this.lookup(modifiers, entry.identifier);
			case ArtifactModifierType.Pool:
				return this.resolvePool(modifiers, process, entry);
			case ArtifactModifierType.Random:
				return resolveRandom(modifiers, process, entry);
		}
	};

	private resolvePool = (
		modifiers: Registry,
		process: ForgeProcess,
		entry: PoolArtifactModifier,
	): Modifier => {
		const candidates = entry.pool
			.map((identifier: string): Modifier => this.lookup(modifiers, identifier))
			.filter((modifier: Modifier): boolean => {
				return !process.hasModifier(modifier.identifier);
			});
		if (candidates.length === 0) {
			logger.notification.all.error(
				"Every modifier in the artifact's pool is on the item already",
				{ artifact: this.identifier, pool: entry.pool },
			);
			return modifiers.mapped["INTERNAL_EXHAUSTED"];
		}
		return pickRandom(candidates);
	};

	private lookup = (modifiers: Registry, identifier: string): Modifier => {
		const modifier = modifiers.mapped[identifier];
		if (modifier === undefined) {
			const error = `Artifact ${this.identifier} names the modifier ${identifier}, which no enabled pack defines`;
			logger.notification.gm.error(error);
			throw new Error(error);
		}
		return modifier;
	};
}

const isFixed = (entry: ArtifactModifier): entry is FixedArtifactModifier => {
	return entry.type === ArtifactModifierType.Fixed;
};

const resolveRandom = (
	modifiers: Registry,
	process: ForgeProcess,
	entry: RandomArtifactModifier,
): Modifier => {
	return drawModifier(
		modifiers,
		process,
		entry.restrictions ?? [entry.slot],
		entry.tags ?? [],
	);
};

const resolveFloat = (spec: FloatSpec): number => {
	switch (spec.type) {
		case FloatSpecType.Set:
			return spec.value;
		case FloatSpecType.Random:
			return rollFloat(spec.luck);
	}
};

const referencedIdentifiers = (entry: ArtifactModifier): string[] => {
	switch (entry.type) {
		case ArtifactModifierType.Fixed:
			return [entry.identifier];
		case ArtifactModifierType.Pool:
			return entry.pool;
		case ArtifactModifierType.Random:
			return [];
	}
};

/** The fields of an artifact base that override its preset, or null for none */
const toBaseOverride = (base: ArtifactBase): BaseOverride | null => {
	const override = Object.fromEntries(
		Object.entries(base).filter(
			(entry: [string, unknown]): boolean => entry[0] !== "equipment",
		),
	);
	if (Object.keys(override).length === 0) {
		return null;
	}
	// The artifact schema validated these fields with the override schema
	// already, so this only narrows the type
	if (!validateBaseOverride(override)) {
		return null;
	}
	return override;
};
