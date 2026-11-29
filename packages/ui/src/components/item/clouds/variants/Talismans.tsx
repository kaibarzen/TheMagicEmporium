import { type JSX, useId } from "react";
import { METAL } from "../../metal/metal";
import { mirrored, svgId } from "../cloudParts";
import styles from "./Talismans.module.css";

/** The cord the charms hang from: a curve sagging toward the item */
const CORD = {
	start: { x: 0, y: 10 },
	control: { x: 62, y: 44 },
	end: { x: 150, y: 26 },
};

interface Charm {
	/** Where along the cord it hangs, 0 at the outer end and 1 at the inner */
	at: number;
	length: number;
	/** Characters written down the charm, top to bottom */
	text: string[];
	/** Offset into the flutter (s), so the charms do not swing in step */
	delay: number;
}

const CHARMS: Charm[] = [
	{ at: 0.22, length: 46, text: ["敕", "令"], delay: 0 },
	{ at: 0.5, length: 54, text: ["鎮", "邪", "符"], delay: -1.3 },
	{ at: 0.78, length: 42, text: ["封", "印"], delay: -2.4 },
];

const WIDTH = 14;
/** String from the cord down to the top of the paper */
const STRING = 4;

/** The point `t` of the way along the cord */
const onCord = (t: number): { x: number; y: number } => {
	const a = (1 - t) ** 2;
	const b = 2 * (1 - t) * t;
	const c = t ** 2;
	return {
		x: a * CORD.start.x + b * CORD.control.x + c * CORD.end.x,
		y: a * CORD.start.y + b * CORD.control.y + c * CORD.end.y,
	};
};

/** One paper charm, tied to the cord at its top centre (0, 0) */
const charm = (options: Charm, fill: string, key: number): JSX.Element => {
	const point = onCord(options.at);
	const height = options.length - STRING;
	const top = STRING;
	const bottom = STRING + height;
	return (
		<g
			key={key}
			transform={`translate(${point.x.toFixed(1)} ${point.y.toFixed(1)})`}
		>
			<g
				className={styles.charm}
				style={{ animationDelay: `${options.delay}s` }}
			>
				<path d={`M0 0 V${top}`} />
				{/* The paper, its foot cut into a swallowtail */}
				<path
					d={`M${-WIDTH / 2} ${top} H${WIDTH / 2} V${bottom} L0 ${bottom - 5} L${-WIDTH / 2} ${bottom} Z`}
					fill={fill}
				/>
				<g
					style={{ fill: METAL.base }}
					stroke="none"
					fontFamily="'Noto Serif JP', serif"
					fontSize={9}
					fontWeight={700}
					textAnchor="middle"
				>
					{options.text.map(
						(character: string, index: number): JSX.Element => (
							<text
								key={character}
								className={styles.glyph}
								x={0}
								y={top + 11 + index * 11}
							>
								{character}
							</text>
						),
					)}
				</g>
			</g>
		</g>
	);
};

/**
 * Paper talismans (符) hanging from a cord and fluttering out of step, as if
 * the item had to be sealed. Navy paper outlined in the metal.
 */
export const Talismans = (): JSX.Element => {
	const fillId = svgId(useId(), "paper");
	const fill = `url(#${fillId})`;
	const cord = `M${CORD.start.x} ${CORD.start.y} Q${CORD.control.x} ${CORD.control.y} ${CORD.end.x} ${CORD.end.y}`;

	const defs = (
		<linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0%" stopColor="#1a1f42" />
			<stop offset="100%" stopColor="#0b0d22" />
		</linearGradient>
	);

	const side = (
		<g
			style={{ stroke: METAL.base }}
			strokeWidth={1.1}
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d={cord} fill="none" strokeWidth={1.4} />
			{CHARMS.map((options: Charm, index: number) =>
				charm(options, fill, index),
			)}
		</g>
	);

	return mirrored(side, defs);
};
