import { equipmentDetails } from "@tme/library/src/item/equipment/equipment.details";
import { Equipment } from "@tme/library/src/item/equipment/equipment.types";
import { namespace } from "@tme/shared/src/namespaceConfig";
import {
	type AllOperations,
	ArrayOperation,
	type ArrayOperations,
	Field,
	type GachaItem5e,
	GachaItemType,
	LockOperation,
	type LockOperations,
	NumberOperation,
	type NumberOperations,
} from "@tme/shared/src/types/GachaItem5e";
import { toVisibilityLevel } from "../../../context/gacha/library/Gacha";
import type { Glyph } from "../parameters/ParameterGlyph";
import {
	ParameterDetailKind,
	type ParameterDetails,
} from "../parameters/parameter.types";
import {
	fieldGlyph,
	fieldLabels,
	formatEquipmentCount,
	sortByFieldOrder,
	visibilityLabels,
} from "../parameters/parameterFields";

/**
 * One thing an envelope or wish does to a pull parameter
 */
export interface ItemEffect {
	key: string;
	field: Field;
	label: string;
	glyph: Glyph;
	/**
	 * What the item does: a set value ("6", "Blind") or a change ("+1", "−2")
	 */
	value: string;
	locked: boolean;
	/**
	 * True when the item breaks any existing lock on this parameter first
	 */
	unlocks: boolean;
	/**
	 * True when the change works against the player (fewer pulls, less luck)
	 */
	worse: boolean;
	details: ParameterDetails;
}

/**
 * A sentence about locks the item breaks (`unlocks`) or sets
 */
export interface LockNote {
	text: string;
	unlocks: boolean;
}

export interface ItemEffects {
	title: string;
	effects: ItemEffect[];
	notes: LockNote[];
}

interface FormattedValue {
	value: string;
	worse: boolean;
}

const noDetails: ParameterDetails = { kind: ParameterDetailKind.None };

const isLockOperation = (
	operation: AllOperations,
): operation is LockOperations => {
	return (
		operation.op === LockOperation.Lock || operation.op === LockOperation.Unlock
	);
};

const isArrayOperation = (
	operation: NumberOperations | ArrayOperations,
): operation is ArrayOperations => {
	return Array.isArray(operation.value);
};

const formatNumber = (value: number): string => {
	return String(Number(value.toFixed(2)));
};

const signed = (value: number): string => {
	if (value < 0) {
		return `−${formatNumber(Math.abs(value))}`;
	}
	return `+${formatNumber(value)}`;
};

const pluralize = (count: number, singular: string, plural: string): string => {
	return Math.abs(count) === 1 ? singular : plural;
};

/**
 * Text for a relative change; `unit` names what is counted, if anything
 */
const formatChange = (
	operation: NumberOperations,
	unit: (amount: number) => string,
): FormattedValue => {
	switch (operation.op) {
		case NumberOperation.Set:
			return {
				value: formatNumber(operation.value),
				worse: false,
			};
		case NumberOperation.Add:
			return {
				value: `${signed(operation.value)}${unit(operation.value)}`,
				worse: operation.value < 0,
			};
		case NumberOperation.Subtract:
			return {
				value: `${signed(-operation.value)}${unit(operation.value)}`,
				worse: operation.value > 0,
			};
		case NumberOperation.Multiply:
			return {
				value: `×${formatNumber(operation.value)}`,
				worse: operation.value < 1,
			};
		case NumberOperation.Divide:
			return {
				value: `÷${formatNumber(operation.value)}`,
				worse: operation.value > 1,
			};
	}
};

const noUnit = (): string => {
	return "";
};

const levelUnit = (amount: number): string => {
	return pluralize(amount, " level", " levels");
};

const formatNumberOperation = (operation: NumberOperations): FormattedValue => {
	if (operation.field !== Field.VisibilityLevel) {
		return formatChange(operation, noUnit);
	}
	if (operation.op === NumberOperation.Set) {
		return {
			value: visibilityLabels[toVisibilityLevel(operation.value)],
			worse: false,
		};
	}
	return formatChange(operation, levelUnit);
};

const equipmentTitles = (values: string[]): string[] => {
	const included = new Set(values);
	return Object.values(Equipment)
		.filter((equipment) => included.has(equipment))
		.map((equipment) => equipmentDetails[equipment].title);
};

const equipmentSectionTitles: Record<ArrayOperation, string> = {
	[ArrayOperation.Set]: "Equipment included",
	[ArrayOperation.Add]: "Equipment added",
	[ArrayOperation.Remove]: "Equipment removed",
};

const buildEquipmentEffect = (
	operation: ArrayOperations,
	key: string,
): ItemEffect => {
	const entries = equipmentTitles(operation.value);
	const count = entries.length;
	const types = pluralize(count, "type", "types");
	const total = Object.values(Equipment).length;
	const formatted: Record<ArrayOperation, FormattedValue> = {
		[ArrayOperation.Set]: {
			value: formatEquipmentCount(count, total),
			worse: false,
		},
		[ArrayOperation.Add]: {
			value: `+${count} ${types}`,
			worse: false,
		},
		[ArrayOperation.Remove]: {
			value: `−${count} ${types}`,
			worse: false,
		},
	};
	const showList = count > 0 && count < total;
	return {
		key,
		field: operation.field,
		label: fieldLabels[operation.field],
		glyph: fieldGlyph(operation.field, false),
		...formatted[operation.op],
		locked: false,
		unlocks: false,
		details: showList
			? {
					kind: ParameterDetailKind.List,
					title: equipmentSectionTitles[operation.op],
					entries,
				}
			: noDetails,
	};
};

const buildNumberEffect = (
	operation: NumberOperations,
	key: string,
): ItemEffect => {
	const blind =
		operation.field === Field.VisibilityLevel &&
		operation.op === NumberOperation.Set &&
		toVisibilityLevel(operation.value) === 0;
	return {
		key,
		field: operation.field,
		label: fieldLabels[operation.field],
		glyph: fieldGlyph(operation.field, blind),
		...formatNumberOperation(operation),
		locked: false,
		unlocks: false,
		details: noDetails,
	};
};

/**
 * "A", "A and B", "A, B and C"
 */
const joinLabels = (labels: string[]): string => {
	if (labels.length <= 1) {
		return labels.join("");
	}
	return `${labels.slice(0, -1).join(", ")} and ${labels[labels.length - 1]}`;
};

const buildNotes = (
	type: GachaItemType,
	locked: Field[],
	unlocked: Field[],
): LockNote[] => {
	const notes: LockNote[] = [];
	if (unlocked.length > 0) {
		notes.push({
			text: `Overrides any lock on ${joinLabels(unlocked.map((field) => fieldLabels[field]))}.`,
			unlocks: true,
		});
	}
	if (locked.length > 0) {
		const others = type === GachaItemType.Envelope ? "Wishes" : "Other wishes";
		const pronoun = locked.length === 1 ? "it" : "them";
		notes.push({
			text: `Locks ${joinLabels(locked.map((field) => fieldLabels[field]))}. ${others} can't change ${pronoun}.`,
			unlocks: false,
		});
	}
	return notes;
};

/**
 * Describes what an envelope or wish does to the pull, read straight from its
 * operations: one effect per value change, plus notes for the locks it sets
 * or breaks. Effects follow the rail's field order, and changes to the same
 * field keep their authored order. A field that is only locked or unlocked
 * gets its own row.
 */
export const buildItemEffects = (item: GachaItem5e): ItemEffects => {
	const flag = item.flags[namespace.gacha.id];
	const effects: ItemEffect[] = [];
	const locked: Field[] = [];
	const unlocked: Field[] = [];

	flag.operations.forEach((operation, index) => {
		const key = `${operation.field}-${index}`;
		if (isLockOperation(operation)) {
			const target = operation.op === LockOperation.Lock ? locked : unlocked;
			if (!target.includes(operation.field)) {
				target.push(operation.field);
			}
			return;
		}
		effects.push(
			isArrayOperation(operation)
				? buildEquipmentEffect(operation, key)
				: buildNumberEffect(operation, key),
		);
	});

	for (const field of [...unlocked, ...locked]) {
		if (!effects.some((effect) => effect.field === field)) {
			effects.push({
				key: `${field}-lock`,
				field,
				label: fieldLabels[field],
				glyph: fieldGlyph(field, false),
				value: locked.includes(field) ? "Locked" : "Unlocked",
				locked: false,
				unlocks: false,
				worse: false,
				details: noDetails,
			});
		}
	}

	return {
		title: flag.type === GachaItemType.Envelope ? "Your draw" : "Changes",
		effects: sortByFieldOrder(effects).map((effect) => ({
			...effect,
			locked: locked.includes(effect.field),
			unlocks: unlocked.includes(effect.field),
		})),
		notes: buildNotes(flag.type, locked, unlocked),
	};
};
