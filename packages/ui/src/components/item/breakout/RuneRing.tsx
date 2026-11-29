import type { JSX, ReactElement } from "react";
import styles from "./RuneRing.module.css";

/** A trigram's three lines from the inside of the ring out; true is a solid (yang) line */
type Trigram = [boolean, boolean, boolean];

/** The eight trigrams (八卦) in the Fu Xi order, clockwise from the top */
const TRIGRAMS: Trigram[] = [
	[true, true, true], // ☰ Heaven
	[false, true, true], // ☴ Wind
	[false, true, false], // ☵ Water
	[false, false, true], // ☶ Mountain
	[false, false, false], // ☷ Earth
	[true, false, false], // ☳ Thunder
	[true, false, true], // ☲ Fire
	[true, true, false], // ☱ Lake
];

const CENTER = 150;
const OUTER_RADIUS = 140;
const INNER_RADIUS = 110;
const DOT_RADIUS = 98;
/** Distance from the centre to each of a trigram's three lines, inside out */
const LINE_RADII = [117, 124, 131];
const BAR_WIDTH = 22;
const BAR_HEIGHT = 3;
/** Gap in the middle of a broken (yin) line */
const BREAK = 6;
const TICKS = 48;

/** One trigram drawn at the top of the ring, its lines running along it */
const trigram = (lines: Trigram, index: number): ReactElement => {
	const angle = (index * 360) / TRIGRAMS.length;
	const left = CENTER - BAR_WIDTH / 2;
	const half = (BAR_WIDTH - BREAK) / 2;
	return (
		<g key={index} transform={`rotate(${angle} ${CENTER} ${CENTER})`}>
			{lines.map((solid: boolean, line: number): ReactElement => {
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

/** Short marks round the outer ring, skipping the spots where trigrams sit */
const ticks = (): ReactElement[] => {
	const perTrigram = TICKS / TRIGRAMS.length;
	return Array.from(
		{ length: TICKS },
		(_, index: number): ReactElement | null => {
			const offset = index % perTrigram;
			if (offset === 0 || offset === 1 || offset === perTrigram - 1) {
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

/**
 * A ring of the eight trigrams turning slowly behind the header art, with a
 * dotted inner ring turning the other way. Drawn in the rarity colour; must
 * sit inside a positioned container above the card.
 */
export const RuneRing = (): JSX.Element => {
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
				{TRIGRAMS.map(trigram)}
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
