export enum ParameterDetailKind {
	None = "NONE",
	Checklist = "CHECKLIST",
	List = "LIST",
	Text = "TEXT",
}

export interface ChecklistEntry {
	text: string;
	included: boolean;
}

/**
 * Extra content shown under a parameter's description in its tooltip:
 * a checklist of what is and isn't included (e.g. visibility) or a plain
 * titled list (e.g. included equipment) or a titled paragraph (e.g. how luck
 * works). Titled details render in their own divided section.
 */
export type ParameterDetails =
	| { kind: ParameterDetailKind.None }
	| { kind: ParameterDetailKind.Checklist; entries: ChecklistEntry[] }
	| { kind: ParameterDetailKind.List; title: string; entries: string[] }
	| { kind: ParameterDetailKind.Text; title: string; text: string };

export enum ChangeDirection {
	Better = "BETTER",
	Worse = "WORSE",
	Neutral = "NEUTRAL",
}

/**
 * How a previewed envelope or wish would change one parameter. `from` is the
 * current value, or null when only the lock state changes.
 */
export interface ParameterChange {
	from: string | null;
	direction: ChangeDirection;
}
