export enum ParameterDetailKind {
	None = "NONE",
	Checklist = "CHECKLIST",
	List = "LIST",
}

export interface ChecklistEntry {
	text: string;
	included: boolean;
}

/**
 * Extra content shown under a parameter's description in its tooltip:
 * a checklist of what is and isn't included (e.g. visibility) or a plain
 * list of everything included (e.g. equipment)
 */
export type ParameterDetails =
	| { kind: ParameterDetailKind.None }
	| { kind: ParameterDetailKind.Checklist; entries: ChecklistEntry[] }
	| { kind: ParameterDetailKind.List; entries: string[] };
