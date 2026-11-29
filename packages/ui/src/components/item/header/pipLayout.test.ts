import { describe, expect, it } from "bun:test";
import { PIP_LAYOUTS } from "@tme/shared/src/types/itemAppearance";
import {
	arrangeArtifactPips,
	arrangeRow,
	PIP_RADIUS,
	type Pip,
} from "./pipLayout";

/** Distance from a diamond's centre to its farthest tip along x */
const reachX = (pip: Pip): number => {
	const turn = (pip.rotation * Math.PI) / 180;
	return (
		PIP_RADIUS *
		pip.scale *
		Math.max(Math.abs(Math.sin(turn)), Math.abs(Math.cos(turn)))
	);
};

/** The diamonds' centres along x, rounded to hundredths and sorted */
const sortedXs = (pips: Pip[], sign: number): number[] => {
	return pips
		.map((pip: Pip): number => Math.round(sign * pip.x * 100) + 0)
		.sort((a: number, b: number): number => a - b);
};

describe("pipLayout", () => {
	it("places a row's diamonds evenly around the centre", () => {
		// ARRANGE & ACT
		const row = arrangeRow(3);

		// ASSERT
		expect(row.pips.map((pip: Pip): number => pip.x)).toEqual([-20, 0, 20]);
	});

	for (const layout of PIP_LAYOUTS) {
		describe(layout, () => {
			it("gives an artifact six diamonds", () => {
				// ARRANGE & ACT
				const arrangement = arrangeArtifactPips(layout);

				// ASSERT
				expect(arrangement.pips).toHaveLength(6);
			});

			it("keeps every diamond inside the divider", () => {
				// ARRANGE & ACT
				const arrangement = arrangeArtifactPips(layout);

				// ASSERT
				for (const pip of arrangement.pips) {
					const reach = PIP_RADIUS * pip.scale;
					expect(pip.y - reach).toBeGreaterThanOrEqual(0);
					expect(pip.y + reach).toBeLessThanOrEqual(arrangement.height);
					expect(Math.abs(pip.x) + reachX(pip)).toBeLessThanOrEqual(
						arrangement.halfWidth + 0.5,
					);
				}
			});

			it("mirrors itself around the centre", () => {
				// ARRANGE & ACT
				const arrangement = arrangeArtifactPips(layout);

				// ASSERT
				expect(sortedXs(arrangement.pips, 1)).toEqual(
					sortedXs(arrangement.pips, -1),
				);
			});
		});
	}
});
