import type { SparkleStyle } from "@tme/shared/src/types/itemAppearance";

/** The card's accent, set by colorStyle on the card */
const ACCENT = "var(--rarity-color)";

/** The accent mixed toward `other` by `amount` (0..100) */
const shade = (other: string, amount: number): string => {
	return `color-mix(in srgb, ${ACCENT}, ${other} ${amount}%)`;
};

/** Colours each sparkle style picks from at random */
export const SPARKLE_PALETTES: Record<SparkleStyle, string[]> = {
	MAGIC: [
		"#FFFFFF",
		"#E8E8F0",
		"#C0C0D8",
		"#FF44CC",
		"#E020A0",
		"#AA44FF",
		"#7B2FBE",
	],
	// CSS colours, so they follow a colour cycle without re-rendering
	ACCENT: [
		shade("#fff", 70),
		shade("#fff", 40),
		shade("#fff", 20),
		ACCENT,
		ACCENT,
		ACCENT,
		shade("#000", 15),
	],
};

/** The colour from the style's palette at `pick` (0..1) */
export const sparkleColor = (style: SparkleStyle, pick: number): string => {
	const palette = SPARKLE_PALETTES[style];
	return palette[
		Math.min(palette.length - 1, Math.floor(pick * palette.length))
	];
};
