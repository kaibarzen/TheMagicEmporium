import { equipmentDetails } from "@tme/library/src/item/equipment/equipment.details";
import { Equipment } from "@tme/library/src/item/equipment/equipment.types";
import type { VisibilityLevel } from "../../../context/gacha/library/Gacha";
import type { PullProcess } from "../../../context/gacha/library/PullProcess";
import { Glyph } from "./ParameterGlyph";
import type { ParameterRowProps } from "./ParameterRow";
import { ParameterDetailKind, type ParameterDetails } from "./parameter.types";

export interface ParameterRowModel extends ParameterRowProps {
	id: string;
}

const visibilityLabels: Record<VisibilityLevel, string> = {
	0: "Blind",
	1: "Low",
	2: "Moderate",
	3: "High",
	4: "Perfect",
};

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

/**
 * Signed luck with at most two decimals, using a typographic minus
 */
export const formatLuck = (value: number): string => {
	const magnitude = Number(Math.abs(value).toFixed(2));
	if (value < 0 && magnitude !== 0) {
		return `−${magnitude}`;
	}
	return `+${magnitude}`;
};

const formatEquipment = (process: PullProcess): string => {
	if (process.equipmentWhitelist.isUnrestricted()) {
		return "All";
	}
	const count = process.equipmentWhitelist.getValue().length;
	if (count === 1) {
		return "1 type";
	}
	return `${count} types`;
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
	if (process.equipmentWhitelist.isUnrestricted()) {
		return noDetails;
	}
	const allowed = new Set(process.equipmentWhitelist.getValue());
	return {
		kind: ParameterDetailKind.List,
		entries: Object.values(Equipment)
			.filter((equipment) => allowed.has(equipment))
			.map((equipment) => equipmentDetails[equipment].title),
	};
};

const describeEquipment = (process: PullProcess): string => {
	const base = "Which kinds of equipment can be drawn.";
	if (process.equipmentWhitelist.isUnrestricted()) {
		return `${base} Every type is currently included.`;
	}
	if (process.equipmentWhitelist.getValue().length === 0) {
		return `${base} Nothing is included, so you can't draw.`;
	}
	return `${base} Currently included:`;
};

/**
 * Turns the resolved pull parameters into the rows shown by the parameter rail
 */
export const buildParameterRows = (
	process: PullProcess,
	visibility: VisibilityLevel,
): ParameterRowModel[] => {
	return [
		{
			id: "reveals",
			label: "Reveals",
			value: String(process.revealAmount.getValue()),
			glyph: Glyph.Reveal,
			locked: process.revealAmount.isLocked(),
			description:
				"How many items are drawn and laid out in front of you to choose from.",
			details: noDetails,
		},
		{
			id: "pulls",
			label: "Pulls",
			value: String(process.pickAmount.getValue()),
			glyph: Glyph.Pull,
			locked: process.pickAmount.isLocked(),
			description:
				"How many of the revealed items you get to keep. Pulls beyond the number of reveals are wasted.",
			details: noDetails,
		},
		{
			id: "visibility",
			label: "Visibility",
			value: visibilityLabels[visibility],
			glyph: visibility === 0 ? Glyph.EyeClosed : Glyph.EyeOpen,
			locked: process.visibilityLevel.isLocked(),
			description: "What you can see of each item before you choose:",
			details: buildVisibilityDetails(visibility),
		},
		{
			id: "rarityLuck",
			label: "Rarity Luck",
			value: formatLuck(process.rarityLuck.getValue()),
			glyph: Glyph.Star,
			locked: process.rarityLuck.isLocked(),
			description:
				"Shifts the odds toward rarer items. Negative luck favours common ones.",
			details: noDetails,
		},
		{
			id: "modifierLuck",
			label: "Modifier Luck",
			value: formatLuck(process.floatLuck.getValue()),
			glyph: Glyph.Sparkle,
			locked: process.floatLuck.isLocked(),
			description:
				"Pushes the modifiers on each item toward stronger rolls. Negative luck weakens them.",
			details: noDetails,
		},
		{
			id: "equipment",
			label: "Equipment",
			value: formatEquipment(process),
			glyph: Glyph.Sword,
			locked: process.equipmentWhitelist.isLocked(),
			description: describeEquipment(process),
			details: buildEquipmentDetails(process),
		},
	];
};
