import { generateBackgroundUrl } from "./generateBackgroundUrl";

/**
 * A value with {backgroundPath} expanded in every string it holds, however
 * deeply nested, so a whole object (such as sprites and their images)
 * resolves like a plain image path. Returns a copy, so the result never
 * shares an object with the value it came from.
 */
export const expandPaths = <T>(value: T): T => {
	return expandValue(value) as T;
};

const expandValue = (value: unknown): unknown => {
	if (typeof value === "string") {
		return generateBackgroundUrl(value);
	}
	if (Array.isArray(value)) {
		return value.map(expandValue);
	}
	if (typeof value === "object" && value !== null) {
		const expanded: Record<string, unknown> = {};
		for (const [key, field] of Object.entries(value)) {
			expanded[key] = expandValue(field);
		}
		return expanded;
	}
	return value;
};
