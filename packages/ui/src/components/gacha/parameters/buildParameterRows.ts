import { equipmentDetails } from "@tme/library/src/item/equipment/equipment.details";
import { Equipment } from "@tme/library/src/item/equipment/equipment.types";
import { Field } from "@tme/shared/src/types/GachaItem5e";
import type { VisibilityLevel } from "../../../context/gacha/library/Gacha";
import {
	MAX_WISH_SLOTS,
	type PullProcess,
} from "../../../context/gacha/library/PullProcess";
import type { Glyph } from "./ParameterGlyph";
import { ParameterDetailKind, type ParameterDetails } from "./parameter.types";
import {
	fieldGlyph,
	fieldLabels,
	formatEquipmentCount,
	formatLuck,
	sortByFieldOrder,
	visibilityLabels,
} from "./parameterFields";

export interface ParameterRowModel {
	id: string;
	field: Field;
	label: string;
	value: string;
	glyph: Glyph;
	locked: boolean;
	description: string;
	details: ParameterDetails;
	/**
	 * Where the value sits on a scale where more is better for the player,
	 * or null when the parameter has no better or worse (equipment)
	 */
	magnitude: number | null;
}

/**
 * What a drawn item reveals before you choose, and the visibility level each
 * piece needs. Mirrors the thresholds used by PullItem.
 */
const visibilityReveals: { text: string; minimum: VisibilityLevel }[] = [
	{ text: "Image", minimum: 1 },
	{ text: "Name and type", minimum: 2 },
	{ text: "Rarity", minimum: 3 },
	{ text: "Modifiers", minimum: 4 },
];

const noDetails: ParameterDetails = { kind: ParameterDetailKind.None };

const formatEquipment = (process: PullProcess): string => {
	return formatEquipmentCount(
		process.equipmentWhitelist.getValue().length,
		Object.values(Equipment).length,
	);
};

const buildVisibilityDetails = (
	visibility: VisibilityLevel,
): ParameterDetails => {
	return {
		kind: ParameterDetailKind.Checklist,
		entries: visibilityReveals.map((reveal) => ({
			text: reveal.text,
			included: visibility >= reveal.minimum,
		})),
	};
};

const buildEquipmentDetails = (process: PullProcess): ParameterDetails => {
	const title = "Included";
	if (process.equipmentWhitelist.isUnrestricted()) {
		return {
			kind: ParameterDetailKind.Text,
			title,
			text: "Every type of equipment.",
		};
	}
	const allowed = new Set(process.equipmentWhitelist.getValue());
	if (allowed.size === 0) {
		return {
			kind: ParameterDetailKind.Text,
			title,
			text: "Nothing, so you can't draw.",
		};
	}
	return {
		kind: ParameterDetailKind.List,
		title,
		entries: Object.values(Equipment)
			.filter((equipment) => allowed.has(equipment))
			.map((equipment) => equipmentDetails[equipment].title),
	};
};

/**
 * Turns the resolved pull parameters into the rows shown by the parameter
 * rail, in `fieldOrder`
 */
export const buildParameterRows = (
	process: PullProcess,
	visibility: VisibilityLevel,
): ParameterRowModel[] => {
	const rows: ParameterRowModel[] = [
		{
			id: "wishes",
			field: Field.WishAmount,
			label: fieldLabels[Field.WishAmount],
			value: String(process.getWishSlots()),
			glyph: fieldGlyph(Field.WishAmount, false),
			locked: process.wishAmount.isLocked(),
			description: `How many wishes you can add to the draw. Each wish opens or closes only the slots after its own. More than ${MAX_WISH_SLOTS} has no effect.`,
			details: noDetails,
			magnitude: process.getWishSlots(),
		},
		{
			id: "reveals",
			field: Field.RevealAmount,
			label: fieldLabels[Field.RevealAmount],
			value: String(process.revealAmount.getValue()),
			glyph: fieldGlyph(Field.RevealAmount, false),
			locked: process.revealAmount.isLocked(),
			description:
				"How many items are drawn and laid out in front of you to choose from.",
			details: noDetails,
			magnitude: process.revealAmount.getValue(),
		},
		{
			id: "pulls",
			field: Field.PickAmount,
			label: fieldLabels[Field.PickAmount],
			value: String(process.pickAmount.getValue()),
			glyph: fieldGlyph(Field.PickAmount, false),
			locked: process.pickAmount.isLocked(),
			description:
				"How many of the revealed items you get to keep. Pulls beyond the number of reveals are wasted.",
			details: noDetails,
			magnitude: process.pickAmount.getValue(),
		},
		{
			id: "visibility",
			field: Field.VisibilityLevel,
			label: fieldLabels[Field.VisibilityLevel],
			value: visibilityLabels[visibility],
			glyph: fieldGlyph(Field.VisibilityLevel, visibility === 0),
			locked: process.visibilityLevel.isLocked(),
			description: "What you can see of each item before you choose:",
			details: buildVisibilityDetails(visibility),
			magnitude: visibility,
		},
		{
			id: "rarityLuck",
			field: Field.RarityLuck,
			label: fieldLabels[Field.RarityLuck],
			value: formatLuck(process.rarityLuck.getValue()),
			glyph: fieldGlyph(Field.RarityLuck, false),
			locked: process.rarityLuck.isLocked(),
			description: "Makes rarer items more likely.",
			details: {
				kind: ParameterDetailKind.Text,
				title: "How it works",
				text: "Each item's rarity is rolled once, plus once more for every full point of luck, the rarest result is kept.",
			},
			magnitude: process.rarityLuck.getValue(),
		},
		{
			id: "modifierLuck",
			field: Field.FloatLuck,
			label: fieldLabels[Field.FloatLuck],
			value: formatLuck(process.floatLuck.getValue()),
			glyph: fieldGlyph(Field.FloatLuck, false),
			locked: process.floatLuck.isLocked(),
			description: "Makes the modifiers on each item stronger.",
			details: {
				kind: ParameterDetailKind.Text,
				title: "How it works",
				text: "Each modifier's strength is rolled once, plus once more for every full point of luck, the strongest result is kept.",
			},
			magnitude: process.floatLuck.getValue(),
		},
		{
			id: "equipment",
			field: Field.EquipmentWhitelist,
			label: fieldLabels[Field.EquipmentWhitelist],
			value: formatEquipment(process),
			glyph: fieldGlyph(Field.EquipmentWhitelist, false),
			locked: process.equipmentWhitelist.isLocked(),
			description: "Which kinds of equipment can be drawn.",
			details: buildEquipmentDetails(process),
			magnitude: null,
		},
	];
	return sortByFieldOrder(rows);
};
