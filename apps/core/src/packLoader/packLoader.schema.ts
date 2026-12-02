import Ajv from "ajv";

const ajv = new Ajv({ removeAdditional: true, useDefaults: true });

export interface PackSchema {
	id: string;
	name: string;
	description: string;
	enabled: boolean;
	modifiers: unknown[];
	themes: unknown[];
	templates: unknown[];
	artifacts: unknown[];
}

export const validatePackSchema = ajv.compile<PackSchema>({
	type: "object",
	required: ["id", "name", "description", "enabled"],
	properties: {
		id: { type: "string" },
		name: { type: "string" },
		description: { type: "string" },
		enabled: { type: "boolean" },
		modifiers: { type: "array", default: [] },
		themes: { type: "array", default: [] },
		templates: { type: "array", default: [] },
		artifacts: { type: "array", default: [] },
	},
});
