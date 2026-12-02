import { merge } from "ts-deepmerge";
import type { BaseOverride } from "../../schemas/item/baseOverride.schema";
import {
	type EquipmentDetail,
	type EquipmentFoundry,
	equipmentDetails,
} from "./equipment.details";
import type { Equipment } from "./equipment.types";

/**
 * The details of a base equipment with an override laid over them. Fields
 * the override leaves out keep the preset's value; its Foundry data merges
 * into the preset's with arrays replaced whole. Returns a copy, so the shared
 * preset is never changed.
 */
export const resolveBase = (
	equipment: Equipment,
	override: BaseOverride | null,
): EquipmentDetail => {
	const preset = structuredClone(equipmentDetails[equipment]);
	if (override === null) {
		return preset;
	}
	return {
		...preset,
		value: override.value ?? preset.value,
		icon: override.icon ?? preset.icon,
		tags: override.tags ?? preset.tags,
		foundry:
			override.foundry === undefined
				? preset.foundry
				: (merge.withOptions(
						{ mergeArrays: false },
						preset.foundry,
						override.foundry,
					) as EquipmentFoundry),
	};
};
