import { type JSX, type ReactElement, useId } from "react";
import { METAL } from "../../metal/metal";
import styles from "../CardCorners.module.css";
import { CornerDetail } from "../cornerDetail";
import { fourCorners } from "../cornerParts";

export interface FretCornersProps {
	/** How much of the fret is drawn; the full fret when omitted */
	detail?: CornerDetail;
}

const DETAIL_RANK: Record<CornerDetail, number> = {
	[CornerDetail.Bracket]: 0,
	[CornerDetail.Stud]: 1,
	[CornerDetail.Full]: 2,
	[CornerDetail.Ornate]: 3,
	[CornerDetail.Socketed]: 4,
};

/** A gem in a diamond setting over the card's corner (5, 5), lit from the top-left */
const gem = (gradientId: string): ReactElement[] => {
	return [
		<polygon
			key="setting"
			points="5,-5 15,5 5,15 -5,5"
			style={{ fill: METAL.lo, stroke: METAL.hi }}
			strokeWidth={1.2}
		/>,
		<polygon
			key="gem"
			points="5,-1.5 11.5,5 5,11.5 -1.5,5"
			fill={`url(#${gradientId})`}
			stroke="none"
		/>,
		<polygon
			key="facet"
			points="5,0.5 7.5,3 5,5 2.5,3"
			style={{ fill: METAL.pale }}
			stroke="none"
			opacity={0.55}
		/>,
	];
};

/**
 * Fret corners (回纹): the square interlocking key pattern from window
 * lattices and bronze vessels, folded into each corner of the card. Built up
 * in layers, so plainer items get a bare bracket and the grandest get
 * the full fret with extra flourishes.
 */
export const FretCorners = (props: FretCornersProps): JSX.Element => {
	const rank = DETAIL_RANK[props.detail ?? CornerDetail.Full];
	const socketed = rank >= DETAIL_RANK[CornerDetail.Socketed];
	// The gradient is shared by all four corners; ids must be valid in url(#…)
	const gradientId = `gem-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
	const layers: ReactElement[] = [];

	layers.push(
		<path key="bracket" d="M5 46 V5 H46" strokeWidth={1.6} fill="none" />,
	);

	if (rank >= DETAIL_RANK[CornerDetail.Full]) {
		layers.push(
			<path key="fret" d="M10 40 V10 H34 V26 H18 V18 H26" fill="none" />,
			<path key="ticks" d="M46 10 H40 M10 46 V40" fill="none" opacity={0.6} />,
		);
	}

	if (rank >= DETAIL_RANK[CornerDetail.Ornate]) {
		layers.push(
			<path
				key="outer"
				d="M0 24 V0 H24"
				fill="none"
				strokeWidth={1}
				opacity={0.55}
			/>,
			<polygon
				key="arm-top"
				points="46,2 49,5 46,8 43,5"
				style={{ fill: socketed ? "var(--rarity-color)" : METAL.hi }}
				stroke="none"
			/>,
			<polygon
				key="arm-left"
				points="5,43 8,46 5,49 2,46"
				style={{ fill: socketed ? "var(--rarity-color)" : METAL.hi }}
				stroke="none"
			/>,
		);
	}

	if (rank >= DETAIL_RANK[CornerDetail.Stud]) {
		layers.push(
			<rect
				key="stud"
				x={2.5}
				y={2.5}
				width={5}
				height={5}
				style={{ fill: METAL.base }}
				stroke="none"
			/>,
		);
	}

	// The gem sits over the stud, so it goes on last
	if (socketed) {
		layers.push(...gem(gradientId));
	}

	const defs = socketed ? (
		<radialGradient id={gradientId} cx="35%" cy="30%" r="75%">
			<stop offset="0%" style={{ stopColor: METAL.pale }} />
			<stop offset="35%" style={{ stopColor: "var(--rarity-color)" }} />
			<stop
				offset="100%"
				style={{
					stopColor: "color-mix(in srgb, var(--rarity-color), #000 55%)",
				}}
			/>
		</radialGradient>
	) : undefined;

	const drawing = (
		<g
			data-detail={props.detail ?? CornerDetail.Full}
			style={{ stroke: METAL.base }}
			strokeWidth={1.4}
			strokeLinecap="square"
			strokeLinejoin="miter"
		>
			{layers}
		</g>
	);

	const className = socketed
		? `${styles.ember} ${styles.socketed}`
		: rank >= DETAIL_RANK[CornerDetail.Ornate]
			? styles.ember
			: undefined;

	return fourCorners(drawing, defs, className);
};
