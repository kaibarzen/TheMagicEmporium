import { describe, expect, it } from "bun:test";
import { getFrameUrl } from "./frameUrl";

describe("getFrameUrl", () => {
	it("swaps the background's extension for .frame.png", () => {
		// ARRANGE & ACT
		const url = getFrameUrl("modules/tme/backgrounds/cave.jpg");

		// ASSERT
		expect(url).toBe("modules/tme/backgrounds/cave.frame.png");
	});

	it("only swaps the extension of the file, not of a folder", () => {
		// ARRANGE & ACT
		const url = getFrameUrl("art/v1.2/cave.webp");

		// ASSERT
		expect(url).toBe("art/v1.2/cave.frame.png");
	});
});
