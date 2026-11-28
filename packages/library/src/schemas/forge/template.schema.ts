import Ajv from "ajv";
import { Rarity } from "../../item/item.types";
import { Restriction } from "../modifiers/application.schema";

// Unknown fields fail validation instead of being dropped, so a typo in a
// template shows up as an error rather than as a silently ignored setting
const ajv = new Ajv();

export interface TemplateAppearance {
	/** Chance (0–1) that the item takes the background of its rolled modifiers */
	modifierBackground: number;
	/** Chance (0–1) that the item rolls a theme */
	theme: number;
}

export interface Template {
	/** Unique id, namespaced: "TME.RARE_SECONDARY" */
	identifier: string;
	/** Item output rarity */
	rarity: Rarity;
	/**
	 * Weight of this template to be rolled. Weights are shared by every
	 * template of every rarity, so together they also set the rarity split
	 */
	weight: number;
	/** Max amount of specific slots that can be rolled */
	slots: Restriction[];
	/** Max amount of points for this item, each float reduces the remaining points until none are left */
	points: number;
	/**
	 * Luck of the rolled floats, supports decimals
	 * @example 0 = neutral
	 * @example 1 = lucky
	 * @example 2 = double lucky
	 * @example -1 = unlucky
	 */
	luck: number;
	gold: {
		/** Guaranteed gold */
		min: number;
		/** Random additional gold */
		additional: number;
		/** Impact factor for the base equipment value */
		equipmentValueImpact: number;
	};
	appearance: TemplateAppearance;
}

const chance = (description: string): object => {
	return { description, type: "number", minimum: 0, maximum: 1 };
};

export const validateTemplate = ajv.compile<Template>({
	title: "Forge Template",
	description:
		"A recipe the forge rolls an item from: its rarity, slot layout, roll budget, gold and how likely it gets a background or theme",
	examples: [
		{
			identifier: "TME.RARE_SECONDARY",
			rarity: "rare",
			weight: 2680,
			slots: ["PRIMARY", "PRIMARY", "SECONDARY"],
			points: 1.6,
			luck: 0,
			gold: { min: 150, additional: 300, equipmentValueImpact: 0.5 },
			appearance: { modifierBackground: 0.2, theme: 0.1 },
		},
	],
	type: "object",
	additionalProperties: false,
	required: [
		"identifier",
		"rarity",
		"weight",
		"slots",
		"points",
		"luck",
		"gold",
		"appearance",
	],
	properties: {
		identifier: {
			description:
				"Unique key under which this template is stored. Use SOURCE.SCREAMING_SNAKE_CASE convention",
			type: "string",
		},
		rarity: {
			description: "Rarity of the forged item",
			type: "string",
			enum: Object.values(Rarity),
		},
		weight: {
			description:
				"Relative chance to roll this template. Shared across every template of every rarity, so the weights also set the rarity split. 0 disables the template",
			type: "number",
			minimum: 0,
		},
		slots: {
			description:
				"Modifier slots the forge may fill, in random order, until the points run out",
			type: "array",
			items: { type: "string", enum: Object.values(Restriction) },
		},
		points: {
			description:
				"Roll budget. Every rolled float is subtracted until nothing is left",
			type: "number",
			minimum: 0,
		},
		luck: {
			description:
				"Luck of the rolled floats, supports decimals. 0 is neutral, 1 lucky, 2 double lucky, -1 unlucky",
			type: "number",
		},
		gold: {
			description: "Gold value of the forged item",
			type: "object",
			additionalProperties: false,
			required: ["min", "additional", "equipmentValueImpact"],
			properties: {
				min: { description: "Guaranteed gold", type: "number", minimum: 0 },
				additional: {
					description: "Random additional gold",
					type: "number",
					minimum: 0,
				},
				equipmentValueImpact: {
					description: "Impact factor for the base equipment value",
					type: "number",
				},
			},
		},
		appearance: {
			description: "How likely the forged item gets a custom look",
			type: "object",
			additionalProperties: false,
			required: ["modifierBackground", "theme"],
			properties: {
				modifierBackground: chance(
					"Chance (0–1) that the item takes the background of its rolled modifiers",
				),
				theme: chance(
					"Chance (0–1) that the item rolls a theme. A theme replaces only the fields it sets, so it sits on top of the modifier background",
				),
			},
		},
	},
});
