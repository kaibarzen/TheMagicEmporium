import { describe, expect, it } from "bun:test";
import { joinClasses } from "./joinClasses";

describe("joinClasses", () => {
	it("joins the classes with spaces", () => {
		// ARRANGE & ACT
		const joined = joinClasses(["frame", "cycle"]);

		// ASSERT
		expect(joined).toBe("frame cycle");
	});

	it("skips missing classes", () => {
		// ARRANGE & ACT
		const joined = joinClasses([undefined, "frame", undefined]);

		// ASSERT
		expect(joined).toBe("frame");
	});

	it("gives no class attribute when every class is missing", () => {
		// ARRANGE & ACT
		const joined = joinClasses([undefined]);

		// ASSERT
		expect(joined).toBeUndefined();
	});
});
