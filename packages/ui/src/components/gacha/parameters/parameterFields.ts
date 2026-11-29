import { Field } from "@tme/shared/src/types/GachaItem5e";
import type { VisibilityLevel } from "../../../context/gacha/library/Gacha";
import { Glyph } from "./ParameterGlyph";

/**
 * Player-facing name of each pull parameter, shared by the rail and the
 * envelope and wish tooltips so both always speak the same words
 */
export const fieldLabels: Record<Field, string> = {
	[Field.RevealAmount]: "Reveals",
	[Field.PickAmount]: "Pulls",
	[Field.VisibilityLevel]: "Visibility",
	[Field.RarityLuck]: "Rarity Luck",
	[Field.FloatLuck]: "Modifier Luck",
	[Field.EquipmentWhitelist]: "Equipment",
	[Field.WishAmount]: "Wishes",
};

/**
 * Order the pull parameters are listed in, shared by the rail and the
 * envelope and wish tooltips
 */
export const fieldOrder: Field[] = [
	Field.WishAmount,
	Field.RevealAmount,
	Field.PickAmount,
	Field.VisibilityLevel,
	Field.RarityLuck,
	Field.FloatLuck,
	Field.EquipmentWhitelist,
];

/**
 * Sorts anything tied to a field into `fieldOrder`, keeping the existing order
 * of entries for the same field
 */
export const sortByFieldOrder = <T extends { field: Field }>(
	entries: T[],
): T[] => {
	return [...entries].sort(
		(a, b) => fieldOrder.indexOf(a.field) - fieldOrder.indexOf(b.field),
	);
};

export const visibilityLabels: Record<VisibilityLevel, string> = {
	0: "Blind",
	1: "Low",
	2: "Moderate",
	3: "High",
	4: "Perfect",
};

/**
 * Icon of each pull parameter. Visibility closes its eye once blind.
 */
export const fieldGlyph = (field: Field, blind: boolean): Glyph => {
	switch (field) {
		case Field.RevealAmount:
			return Glyph.Reveal;
		case Field.PickAmount:
			return Glyph.Pull;
		case Field.VisibilityLevel:
			return blind ? Glyph.EyeClosed : Glyph.EyeOpen;
		case Field.RarityLuck:
			return Glyph.Star;
		case Field.FloatLuck:
			return Glyph.Sparkle;
		case Field.EquipmentWhitelist:
			return Glyph.Sword;
		case Field.WishAmount:
			return Glyph.Orbit;
	}
};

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

/**
 * "All", "1 type" or "n types" for a number of allowed equipment types
 */
export const formatEquipmentCount = (count: number, total: number): string => {
	if (count === total) {
		return "All";
	}
	if (count === 1) {
		return "1 type";
	}
	return `${count} types`;
};
