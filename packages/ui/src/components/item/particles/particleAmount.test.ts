import { describe, expect, it } from "bun:test";
import { emberAmount, spriteAmount } from "./particleAmount";

describe("emberAmount", () => {
	it("gives longer cards more embers", () => {
		// ARRANGE & ACT
		const short = emberAmount(1);
		const long = emberAmount(4);

		// ASSERT
		expect(long).toBe(short * 4);
	});

	it("treats an empty card as one modifier", () => {
		// ARRANGE & ACT
		const amount = emberAmount(0);

		// ASSERT
		expect(amount).toBe(emberAmount(1));
	});
});

describe("spriteAmount", () => {
	it("gives longer cards more sprites", () => {
		// ARRANGE & ACT
		const short = spriteAmount("FALL", "MEDIUM", 1);
		const long = spriteAmount("FALL", "MEDIUM", 4);

		// ASSERT
		expect(long).toBe(short * 4);
	});

	it("shows more sprites the stronger the intensity", () => {
		// ARRANGE & ACT
		const mild = spriteAmount("WANDER", "MILD", 3);
		const extreme = spriteAmount("WANDER", "EXTREME", 3);

		// ASSERT
		expect(extreme).toBeGreaterThan(mild);
	});

	it("always shows at least one sprite", () => {
		// ARRANGE & ACT
		const amount = spriteAmount("CRAWL", "MILD", 0);

		// ASSERT
		expect(amount).toBe(1);
	});

	it("keeps orbiting sprites the same on every card, since they circle the header art", () => {
		// ARRANGE & ACT
		const short = spriteAmount("ORBIT", "MEDIUM", 1);
		const long = spriteAmount("ORBIT", "MEDIUM", 6);

		// ASSERT
		expect(long).toBe(short);
	});
});
