import { afterEach, describe, expect, it, spyOn } from "bun:test";
import { pickWeighted } from "./pickWeighted";

interface Entry {
	id: string;
	weight: number;
}

const weightOf = (entry: Entry): number => {
	return entry.weight;
};

describe("pickWeighted", () => {
	afterEach(() => {
		spyOn(Math, "random").mockRestore();
	});

	it("returns null when nothing has weight", () => {
		// ARRANGE
		const pool: Entry[] = [{ id: "a", weight: 0 }];

		// ACT
		const picked = pickWeighted(pool, weightOf);

		// ASSERT
		expect(picked).toBeNull();
	});

	it("never picks an entry without weight", () => {
		// ARRANGE
		const pool: Entry[] = [
			{ id: "none", weight: 0 },
			{ id: "some", weight: 1 },
		];
		spyOn(Math, "random").mockReturnValue(0);

		// ACT
		const picked = pickWeighted(pool, weightOf);

		// ASSERT
		expect(picked?.id).toBe("some");
	});

	it("picks entries in proportion to their weight", () => {
		// ARRANGE
		const pool: Entry[] = [
			{ id: "light", weight: 1 },
			{ id: "heavy", weight: 3 },
		];
		spyOn(Math, "random").mockReturnValue(0.3);

		// ACT
		const picked = pickWeighted(pool, weightOf);

		// ASSERT
		expect(picked?.id).toBe("heavy");
	});
});
