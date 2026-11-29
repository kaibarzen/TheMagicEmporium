import { type JSX, useId } from "react";
import { METAL } from "../../metal/metal";
import { GROW_ON_LINE, mirrored, svgId } from "../cloudParts";
import styles from "./BronzeCauldrons.module.css";

/** The inscription cast round the belly: 天命永昌, "the mandate of heaven, forever flourishing" */
const INSCRIPTION = ["天", "命", "永", "昌"];

/**
 * An ancient ding (鼎) on each side: a round belly on three legs with upright
 * handles and an inscription round its belly, like an altar the item is displayed
 * on. Navy body outlined in the metal.
 */
export const BronzeCauldrons = (): JSX.Element => {
	const fillId = svgId(useId(), "body");
	const fill = `url(#${fillId})`;

	const defs = (
		<linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0%" stopColor="#1a1f42" />
			<stop offset="100%" stopColor="#0b0d22" />
		</linearGradient>
	);

	const side = (
		<g
			transform={GROW_ON_LINE}
			style={{ stroke: METAL.base }}
			strokeWidth={1.3}
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			{/* Handles standing up from the rim */}
			<path d="M36 48 V36 H45 V48 M79 48 V36 H88 V48" fill="none" />
			{/* Three legs; the middle one stands behind */}
			<path d="M59 80 V95 H65 V80" fill={fill} opacity={0.8} />
			<path d="M38 76 L32 95 H39 L45 79" fill={fill} />
			<path d="M86 76 L92 95 H85 L79 79" fill={fill} />
			<path
				d="M28 52 H96 C96 70 84 82 62 82 C40 82 28 70 28 52 Z"
				fill={fill}
			/>
			<rect x={25} y={47} width={74} height={5} rx={1.5} fill={fill} />
			<g
				style={{ fill: METAL.base }}
				stroke="none"
				fontFamily="'Noto Serif JP', serif"
				fontSize={9}
				fontWeight={700}
				textAnchor="middle"
			>
				{INSCRIPTION.map(
					(character: string, index: number): JSX.Element => (
						<text
							key={character}
							className={styles.glyph}
							x={44 + index * 12}
							y={66}
						>
							{character}
						</text>
					),
				)}
			</g>
			<path
				d="M32 56 H92 M35 68 H89"
				fill="none"
				strokeWidth={0.8}
				opacity={0.6}
			/>
		</g>
	);

	return mirrored(side, defs);
};
