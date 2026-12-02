import type { ItemAppearance } from "@tme/shared/src/types/itemAppearance";
import Ajv from "ajv";
import { Equipment } from "../../item/equipment/equipment.types";
import { Tag } from "../../item/tag.types";
import { itemAppearanceSchema } from "../appearance/itemAppearance.schema";
import {
	type BaseOverride,
	baseOverrideSchema,
} from "../item/baseOverride.schema";
import { Restriction } from "../modifiers/application.schema";

// Unknown fields fail validation instead of being dropped, so a typo in an
// artifact shows up as an error rather than as a setting silently ignored.
// The discriminator picks the branch of a modifier or float by its type, so
// an error names the fields of that branch only
const ajv = new Ajv({ useDefaults: true, discriminator: true });

/** How the float of an artifact modifier is decided */
export enum FloatSpecType {
	/** Always the same float */
	Set = "SET",
	/** Rolled with luck every time the artifact is forged */
	Random = "RANDOM",
}

export interface SetFloat {
	type: FloatSpecType.Set;
	/** The float, 0 to 1 */
	value: number;
}

export interface RandomFloat {
	type: FloatSpecType.Random;
	/**
	 * Luck of the roll, supports decimals
	 * @example 0 = neutral
	 * @example 1 = best of two
	 * @example -1 = worst of two
	 */
	luck: number;
}

export type FloatSpec = SetFloat | RandomFloat;

/** How an artifact modifier is chosen */
export enum ArtifactModifierType {
	/** Always this modifier */
	Fixed = "FIXED",
	/** One modifier picked evenly from a list */
	Pool = "POOL",
	/** A weighted draw from every rollable modifier, by the forge's rules */
	Random = "RANDOM",
}

interface ArtifactModifierBase {
	/** Slot the modifier lands in, whatever its own restriction */
	slot: Restriction;
	float: FloatSpec;
}

export interface FixedArtifactModifier extends ArtifactModifierBase {
	type: ArtifactModifierType.Fixed;
	identifier: string;
}

export interface PoolArtifactModifier extends ArtifactModifierBase {
	type: ArtifactModifierType.Pool;
	/** Identifiers to pick from; weight is ignored, so weight-0 modifiers work */
	pool: string[];
}

export interface RandomArtifactModifier extends ArtifactModifierBase {
	type: ArtifactModifierType.Random;
	/** Restrictions the drawn modifier may have. Defaults to the slot */
	restrictions?: Restriction[];
	/** Tags the item counts as carrying for this draw only */
	tags?: Tag[];
	/** Draw only modifiers whose own whitelistedBy names one of these tags */
	whitelistedBy?: Tag[];
}

export type ArtifactModifier =
	| FixedArtifactModifier
	| PoolArtifactModifier
	| RandomArtifactModifier;

/** The base of an artifact: a preset equipment, optionally overridden */
export interface ArtifactBase extends BaseOverride {
	equipment: Equipment;
}

export interface ArtifactSchema {
	/** Unique id, namespaced: "TME.SWEETFROST" */
	identifier: string;
	/** The item's name, used as it is */
	name: string;
	base: ArtifactBase;
	/** Gold on top of the base's value */
	currency: number;
	/** Short line about the item, or null for none */
	description: string | null;
	/** The item's backstory, or null for none */
	lore: string | null;
	/** Tags added to the item, deciding the modifiers RANDOM may draw */
	tags: Tag[];
	/** Card look, exactly as stored on the item */
	appearance: ItemAppearance;
	modifiers: ArtifactModifier[];
}

const slotSchema = {
	description:
		"Slot the modifier lands in, whatever restriction the modifier itself has",
	type: "string",
	enum: Object.values(Restriction),
};

const floatSchema = {
	description:
		'How the float is decided: { "type": "SET", "value": 0.8 } always uses that float, { "type": "RANDOM", "luck": 1 } rolls it with luck on every forge',
	type: "object",
	discriminator: { propertyName: "type" },
	required: ["type"],
	oneOf: [
		{
			type: "object",
			additionalProperties: false,
			required: ["type", "value"],
			properties: {
				type: { const: FloatSpecType.Set },
				value: {
					description: "The float, from 0 to 1",
					type: "number",
					minimum: 0,
					maximum: 1,
				},
			},
		},
		{
			type: "object",
			additionalProperties: false,
			required: ["type", "luck"],
			properties: {
				type: { const: FloatSpecType.Random },
				luck: {
					description:
						"Luck of the roll, supports decimals. 0 is one roll, 1 the best of two, -1 the worst of two",
					type: "number",
				},
			},
		},
	],
};

const identifierList = (description: string): object => {
	return {
		description,
		type: "array",
		minItems: 1,
		items: { type: "string" },
	};
};

const modifierSchema = {
	description:
		"One modifier of the artifact: FIXED always adds the same one, POOL picks one evenly from a list, RANDOM draws one by weight like the forge does",
	type: "object",
	discriminator: { propertyName: "type" },
	required: ["type"],
	oneOf: [
		{
			type: "object",
			additionalProperties: false,
			required: ["type", "slot", "identifier", "float"],
			properties: {
				type: { const: ArtifactModifierType.Fixed },
				slot: slotSchema,
				identifier: {
					description:
						"Identifier of a modifier from any pack. Slot, tag and weight rules are skipped, so a weight-0 modifier works",
					type: "string",
				},
				float: floatSchema,
			},
		},
		{
			type: "object",
			additionalProperties: false,
			required: ["type", "slot", "pool", "float"],
			properties: {
				type: { const: ArtifactModifierType.Pool },
				slot: slotSchema,
				pool: identifierList(
					"Identifiers of modifiers to pick one from, each as likely. Slot, tag and weight rules are skipped; modifiers already on the item are not picked",
				),
				float: floatSchema,
			},
		},
		{
			type: "object",
			additionalProperties: false,
			required: ["type", "slot", "float"],
			properties: {
				type: { const: ArtifactModifierType.Random },
				slot: slotSchema,
				restrictions: {
					description:
						"Restrictions the drawn modifier may have, so a SECONDARY modifier can be drawn for a PRIMARY slot. Defaults to the slot",
					type: "array",
					minItems: 1,
					items: { type: "string", enum: Object.values(Restriction) },
				},
				tags: {
					description:
						"Tags the item counts as carrying for this draw only, opening up modifiers whitelisted by them",
					type: "array",
					items: { type: "string", enum: Object.values(Tag) },
				},
				whitelistedBy: {
					description:
						'Draw only modifiers whose own whitelistedBy names one of these tags. ["WEAPON", "WEAPON_MELEE"] draws weapon modifiers only and leaves out modifiers that fit any item',
					type: "array",
					minItems: 1,
					items: { type: "string", enum: Object.values(Tag) },
				},
				float: floatSchema,
			},
		},
	],
};

export const validateArtifact = ajv.compile<ArtifactSchema>({
	title: "Artifact",
	description:
		"A one-of-a-kind item that always forges the same: a fixed name, base and lore, with set or randomised modifiers. Once forged it carries every definition it needs, so it never depends on its pack again",
	examples: [
		{
			identifier: "TME.SWEETFROST",
			name: "Sweetfrost",
			base: { equipment: "GREATSWORD" },
			currency: 6000,
			lore: "Climbers found it frozen in the ice near the snowy peaks of the Thunderkeep.",
			modifiers: [
				{
					type: "FIXED",
					slot: "PRIMARY",
					identifier: "TME.FLASH_FROZEN",
					float: { type: "SET", value: 1 },
				},
				{
					type: "RANDOM",
					slot: "SECONDARY",
					restrictions: ["PRIMARY", "SECONDARY"],
					whitelistedBy: ["WEAPON", "WEAPON_MELEE"],
					float: { type: "RANDOM", luck: 1 },
				},
			],
		},
	],
	type: "object",
	additionalProperties: false,
	required: ["identifier", "name", "base", "currency", "modifiers"],
	properties: {
		identifier: {
			description:
				"Unique key under which this artifact is stored. Use SOURCE.SCREAMING_SNAKE_CASE convention",
			type: "string",
		},
		name: {
			description:
				"The item's name, used as it is: no rarity or adjective is added",
			type: "string",
		},
		base: {
			...baseOverrideSchema,
			description:
				"The base equipment the artifact is made from, and any of its fields to override. Fields left out keep the preset's value, such as its damage dice and attack activities",
			required: ["equipment"],
			properties: {
				equipment: {
					description: "The preset base equipment",
					type: "string",
					enum: Object.values(Equipment),
				},
				...baseOverrideSchema.properties,
			},
		},
		currency: {
			description: "Gold on top of the base's value",
			type: "number",
			minimum: 0,
		},
		description: {
			description:
				"Short line about the item, shown under its name. See documentation/ItemText.md",
			type: ["string", "null"],
			default: null,
		},
		lore: {
			description:
				"The item's backstory, shown on a plate below the header. See documentation/ItemText.md",
			type: ["string", "null"],
			default: null,
		},
		tags: {
			description:
				"Tags added to the item on top of its base's, deciding the modifiers RANDOM entries may draw",
			type: "array",
			items: { type: "string", enum: Object.values(Tag) },
			default: [],
		},
		appearance: { ...itemAppearanceSchema, default: {} },
		modifiers: {
			description:
				"The artifact's modifiers. FIXED entries are added first, then POOL and RANDOM entries in the order written",
			type: "array",
			items: modifierSchema,
		},
	},
});
