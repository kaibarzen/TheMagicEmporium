import type { RuneStyle } from "@tme/shared/src/types/itemAppearance";
import type { JSX, ReactElement } from "react";
import styles from "./RuneRing.module.css";
import { RUNE_GLYPH_EM, RUNE_GLYPHS, type RuneCharacter } from "./runeGlyphs";

/** A trigram's three lines from the inside of the ring out; true is a solid (yang) line */
type Trigram = [boolean, boolean, boolean];

/** One of the eight trigrams (八卦), as its lines and its name */
interface Rune {
	lines: Trigram;
	character: RuneCharacter;
}

/** The eight trigrams in the Fu Xi order, clockwise from the top */
const RUNES: Rune[] = [
	{ lines: [true, true, true], character: "乾" }, // ☰ Heaven
	{ lines: [false, true, true], character: "巽" }, // ☴ Wind
	{ lines: [false, true, false], character: "坎" }, // ☵ Water
	{ lines: [false, false, true], character: "艮" }, // ☶ Mountain
	{ lines: [false, false, false], character: "坤" }, // ☷ Earth
	{ lines: [true, false, false], character: "震" }, // ☳ Thunder
	{ lines: [true, false, true], character: "離" }, // ☲ Fire
	{ lines: [true, true, false], character: "兌" }, // ☱ Lake
];

const CENTER = 150;
const OUTER_RADIUS = 140;
const INNER_RADIUS = 110;
const DOT_RADIUS = 98;
/** Distance from the centre to each of a trigram's three lines, inside out */
const LINE_RADII = [117, 124, 131];
/** Distance from the centre to the middle of each character, halfway across the band */
const CHARACTER_RADIUS = (OUTER_RADIUS + INNER_RADIUS) / 2;
/** Height of a character's em, leaving a little room to the rings either side */
const CHARACTER_SIZE = 22;
const BAR_WIDTH = 22;
const BAR_HEIGHT = 3;
/** Gap in the middle of a broken (yin) line */
const BREAK = 6;
const TICKS = 48;

/** Rotation that carries a mark from the top of the ring to its rune's spot */
const runeAngle = (index: number): number => {
	return (index * 360) / RUNES.length;
};

/** One trigram drawn at the top of the ring, its lines running along it */
const trigram = (rune: Rune, index: number): ReactElement => {
	const angle = runeAngle(index);
	const left = CENTER - BAR_WIDTH / 2;
	const half = (BAR_WIDTH - BREAK) / 2;
	return (
		<g key={index} transform={`rotate(${angle} ${CENTER} ${CENTER})`}>
			{rune.lines.map((solid: boolean, line: number): ReactElement => {
				const y = CENTER - LINE_RADII[line] - BAR_HEIGHT / 2;
				if (solid) {
					return (
						<rect
							key={line}
							className={styles.bar}
							x={left}
							y={y}
							width={BAR_WIDTH}
							height={BAR_HEIGHT}
						/>
					);
				}
				return (
					<g key={line}>
						<rect
							className={styles.bar}
							x={left}
							y={y}
							width={half}
							height={BAR_HEIGHT}
						/>
						<rect
							className={styles.bar}
							x={left + half + BREAK}
							y={y}
							width={half}
							height={BAR_HEIGHT}
						/>
					</g>
				);
			})}
		</g>
	);
};

/**
 * One trigram's name drawn at the top of the ring, its head facing outward.
 * The names are baked into paths so they show without a CJK font installed.
 */
const character = (rune: Rune, index: number): ReactElement => {
	const scale = CHARACTER_SIZE / RUNE_GLYPH_EM;
	return (
		<g
			key={index}
			transform={`rotate(${runeAngle(index)} ${CENTER} ${CENTER})`}
		>
			<path
				className={styles.bar}
				data-rune={rune.character}
				d={RUNE_GLYPHS[rune.character]}
				transform={`translate(${CENTER} ${CENTER - CHARACTER_RADIUS}) scale(${scale})`}
			/>
		</g>
	);
};

/** How each RuneStyle draws a rune in its spot on the ring */
const RUNE_DRAWINGS: Record<
	RuneStyle,
	(rune: Rune, index: number) => ReactElement
> = {
	TRIGRAMS: trigram,
	HANZI: character,
};

/** Short marks round the outer ring, skipping the spots where runes sit */
const ticks = (): ReactElement[] => {
	const perRune = TICKS / RUNES.length;
	return Array.from(
		{ length: TICKS },
		(_, index: number): ReactElement | null => {
			const offset = index % perRune;
			if (offset === 0 || offset === 1 || offset === perRune - 1) {
				return null;
			}
			const angle = (index * 360) / TICKS;
			return (
				<path
					key={index}
					className={styles.line}
					d={`M${CENTER} ${CENTER - OUTER_RADIUS + 2} V${CENTER - OUTER_RADIUS + 7}`}
					strokeWidth={1}
					transform={`rotate(${angle} ${CENTER} ${CENTER})`}
				/>
			);
		},
	).filter((tick): tick is ReactElement => tick !== null);
};

export interface RuneRingProps {
	/** How the eight trigrams are written: as their lines or as their names */
	runes: RuneStyle;
}

/**
 * A ring of the eight trigrams turning slowly behind the header art, with a
 * dotted inner ring turning the other way. Drawn in the rarity colour; must
 * sit inside a positioned container above the card.
 */
export const RuneRing = (props: RuneRingProps): JSX.Element => {
	return (
		<svg className={styles.root} viewBox="0 0 300 300" aria-hidden="true">
			<g className={styles.ring}>
				<circle
					className={styles.line}
					cx={CENTER}
					cy={CENTER}
					r={OUTER_RADIUS}
					strokeWidth={1.2}
				/>
				<circle
					className={styles.line}
					cx={CENTER}
					cy={CENTER}
					r={INNER_RADIUS}
					strokeWidth={0.8}
				/>
				{ticks()}
				{RUNES.map(RUNE_DRAWINGS[props.runes])}
			</g>
			<circle
				className={`${styles.line} ${styles.inner}`}
				cx={CENTER}
				cy={CENTER}
				r={DOT_RADIUS}
				strokeWidth={1.6}
				strokeDasharray="0.1 9"
				strokeLinecap="round"
			/>
		</svg>
	);
};
