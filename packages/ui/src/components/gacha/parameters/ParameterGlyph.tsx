import type { JSX } from "react";
import styles from "./ParameterGlyph.module.css";

export enum Glyph {
	Reveal = "REVEAL",
	Pull = "PULL",
	EyeOpen = "EYE_OPEN",
	EyeClosed = "EYE_CLOSED",
	Star = "STAR",
	Sparkle = "SPARKLE",
	Sword = "SWORD",
	Orbit = "ORBIT",
}

interface ParameterGlyphProps {
	glyph: Glyph;
}

/**
 * Each path's bounding box is not centered in the 24x24 grid, so every glyph
 * gets a viewBox shifted onto its own center to sit optically centered
 */
const viewBoxes: Record<Glyph, string> = {
	[Glyph.Reveal]: "0 0 24 24",
	[Glyph.Pull]: "0 0 24 24",
	[Glyph.EyeOpen]: "0 0 24 24",
	[Glyph.EyeClosed]: "0 0.25 24 24",
	[Glyph.Star]: "0 -0.75 24 24",
	[Glyph.Sparkle]: "0 0 24 24",
	[Glyph.Sword]: "-0.25 0.25 24 24",
	[Glyph.Orbit]: "0 0 24 24",
};

const renderPath = (glyph: Glyph): JSX.Element => {
	switch (glyph) {
		case Glyph.Reveal:
			return (
				<path
					d="M12 3l7 9-7 9-7-9z"
					fill="none"
					stroke="currentColor"
					strokeWidth={3}
					strokeLinejoin="round"
				/>
			);
		case Glyph.Pull:
			return <path d="M12 3l7 9-7 9-7-9z" fill="currentColor" />;
		case Glyph.EyeOpen:
			return (
				<path
					d="M2 12c3-4.5 6.5-6.5 10-6.5s7 2 10 6.5c-3 4.5-6.5 6.5-10 6.5S5 16.5 2 12zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0-5"
					fill="none"
					stroke="currentColor"
					strokeWidth={2.8}
					strokeLinecap="round"
				/>
			);
		case Glyph.EyeClosed:
			return (
				<path
					d="M2 8c3 4 6.5 6 10 6s7-2 10-6M6 12.5l-1.5 2M12 14v2.5M18 12.5l1.5 2"
					fill="none"
					stroke="currentColor"
					strokeWidth={2.8}
					strokeLinecap="round"
				/>
			);
		case Glyph.Star:
			return (
				<path
					d="M12 2.5l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.8 6.2 20l1.4-6.4-4.9-4.4 6.5-.7z"
					fill="currentColor"
				/>
			);
		case Glyph.Sparkle:
			return (
				<path
					d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"
					fill="currentColor"
				/>
			);
		case Glyph.Sword:
			return (
				<path
					d="M19 5L9 15M14 4.5h5.5V10M6 13l5 5M4 20l3-3"
					fill="none"
					stroke="currentColor"
					strokeWidth={3}
					strokeLinecap="round"
				/>
			);
		case Glyph.Orbit:
			return (
				<g fill="currentColor">
					<path
						d="M14.5 4.4A8 8 0 1 1 4.4 9.5"
						fill="none"
						stroke="currentColor"
						strokeWidth={2.4}
						strokeLinecap="round"
					/>
					<circle cx="12" cy="12" r="2.6" />
					<circle cx="6.3" cy="6.3" r="2.6" />
				</g>
			);
	}
};

/**
 * Small monochrome icon for one pull parameter, colored by `currentColor`
 */
export const ParameterGlyph = (props: ParameterGlyphProps): JSX.Element => {
	return (
		<svg
			className={styles.root}
			viewBox={viewBoxes[props.glyph]}
			aria-hidden="true"
		>
			{renderPath(props.glyph)}
		</svg>
	);
};
