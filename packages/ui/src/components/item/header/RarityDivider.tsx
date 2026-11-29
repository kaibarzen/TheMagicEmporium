import type { ReactElement } from "react";
import { METAL } from "../metal/metal";
import {
	PIP_CORE_RADIUS,
	PIP_RADIUS,
	type Pip,
	type PipArrangement,
} from "./pipLayout";

const DIVIDER_WIDTH = 180;
const DIVIDER_CENTER = DIVIDER_WIDTH / 2;
/** Space between the outermost diamonds and the studs that end the rails. */
const RAIL_GAP = 8;

const diamondPath = (radius: number): string => {
	return `M0 ${-radius} L${radius} 0 L0 ${radius} L${-radius} 0 Z`;
};

const OUTLINE_PATH = diamondPath(PIP_RADIUS);
const CORE_PATH = diamondPath(PIP_CORE_RADIUS);

interface PipMarkProps {
	pip: Pip;
	fill: string;
}

/** One outlined diamond with an accent core */
const PipMark = (props: PipMarkProps): ReactElement => {
	const x = DIVIDER_CENTER + props.pip.x;
	return (
		<g
			data-testid="rarity-pip"
			transform={`translate(${x} ${props.pip.y}) rotate(${props.pip.rotation}) scale(${props.pip.scale})`}
		>
			<path
				d={OUTLINE_PATH}
				fill="none"
				style={{ stroke: METAL.text }}
				strokeWidth="1"
				vectorEffect="non-scaling-stroke"
			/>
			<path d={CORE_PATH} style={{ fill: props.fill }} />
		</g>
	);
};

export interface RarityDividerProps {
	/** Where the diamonds sit */
	arrangement: PipArrangement;
	/** Fill of each diamond's core: the rarity colour */
	fill: string;
}

/** Ornamental divider under the item name, holding the rarity diamonds between two rails. */
export const RarityDivider = (props: RarityDividerProps): ReactElement => {
	const arrangement = props.arrangement;
	const railY = arrangement.railY;
	const leftEdge = DIVIDER_CENTER - arrangement.halfWidth;
	const rightEdge = DIVIDER_CENTER + arrangement.halfWidth;

	return (
		<svg
			aria-hidden="true"
			data-testid="rarity-pip-divider"
			width={DIVIDER_WIDTH}
			height={arrangement.height}
			viewBox={`0 0 ${DIVIDER_WIDTH} ${arrangement.height}`}
		>
			<path
				d={`M6 ${railY} H${leftEdge - RAIL_GAP * 2}`}
				style={{ stroke: METAL.lo }}
				strokeWidth="1"
			/>
			<path
				d={`M${rightEdge + RAIL_GAP * 2} ${railY} H${DIVIDER_WIDTH - 6}`}
				style={{ stroke: METAL.lo }}
				strokeWidth="1"
			/>
			<circle cx="3" cy={railY} r="1.3" style={{ fill: METAL.lo }} />
			<circle
				cx={DIVIDER_WIDTH - 3}
				cy={railY}
				r="1.3"
				style={{ fill: METAL.lo }}
			/>
			<circle
				cx={leftEdge - RAIL_GAP}
				cy={railY}
				r="1.3"
				style={{ fill: METAL.text }}
			/>
			<circle
				cx={rightEdge + RAIL_GAP}
				cy={railY}
				r="1.3"
				style={{ fill: METAL.text }}
			/>
			{arrangement.pips.map((pip: Pip, index: number): ReactElement => {
				return <PipMark key={index} pip={pip} fill={props.fill} />;
			})}
			{arrangement.hub && (
				<circle
					cx={DIVIDER_CENTER}
					cy={railY}
					r="1.6"
					style={{ fill: METAL.hi }}
				/>
			)}
		</svg>
	);
};
