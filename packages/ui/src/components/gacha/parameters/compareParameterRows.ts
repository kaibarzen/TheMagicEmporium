import type { ParameterRowModel } from "./buildParameterRows";
import { ChangeDirection, type ParameterChange } from "./parameter.types";

export interface ComparedParameterRow {
	row: ParameterRowModel;
	change: ParameterChange | null;
}

const resolveDirection = (
	current: ParameterRowModel,
	next: ParameterRowModel,
): ChangeDirection => {
	if (
		current.magnitude === null ||
		next.magnitude === null ||
		current.magnitude === next.magnitude
	) {
		return ChangeDirection.Neutral;
	}
	if (next.magnitude > current.magnitude) {
		return ChangeDirection.Better;
	}
	return ChangeDirection.Worse;
};

const compareRow = (
	current: ParameterRowModel,
	next: ParameterRowModel,
): ParameterChange | null => {
	const valueChanged = current.value !== next.value;
	if (!valueChanged && current.locked === next.locked) {
		return null;
	}
	return {
		from: valueChanged ? current.value : null,
		direction: resolveDirection(current, next),
	};
};

/**
 * Pairs every previewed row with how it differs from the current pull. Rows
 * are matched by id, so both lists must come from buildParameterRows.
 */
export const compareParameterRows = (
	current: ParameterRowModel[],
	next: ParameterRowModel[],
): ComparedParameterRow[] => {
	const currentById = new Map(current.map((row) => [row.id, row]));
	return next.map((row) => {
		const before = currentById.get(row.id);
		return {
			row,
			change: before === undefined ? null : compareRow(before, row),
		};
	});
};
