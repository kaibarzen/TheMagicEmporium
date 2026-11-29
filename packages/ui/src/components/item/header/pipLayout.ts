import type { PipLayout } from "@tme/shared/src/types/itemAppearance";

/** Half-width of one diamond at full size: from its centre to a side tip. */
export const PIP_RADIUS = 6;
/** Half-width of the accent core inside a diamond at full size. */
export const PIP_CORE_RADIUS = 2.5;
/** Space between neighbouring diamonds in a row. */
const ROW_GAP = 8;

/** One diamond on the divider */
export interface Pip {
	/** Centre, in divider units from the divider's horizontal centre */
	x: number;
	/** Centre, in divider units from the divider's top edge */
	y: number;
	/** Size relative to a full-size diamond */
	scale: number;
	/** Turn in degrees, clockwise; 0 points the diamond straight up */
	rotation: number;
}

/** Where the diamonds of one divider sit, and how much room they take */
export interface PipArrangement {
	/** Height of the divider */
	height: number;
	/** Height of the divider's rails, from its top edge */
	railY: number;
	/** Distance from the centre to the outermost diamond edge along the rails */
	halfWidth: number;
	pips: Pip[];
	/** True when a bright hub dot marks the centre, as on the rosette */
	hub: boolean;
}

/** `count` full-size diamonds side by side: every rarity's default */
export const arrangeRow = (count: number): PipArrangement => {
	const step = PIP_RADIUS * 2 + ROW_GAP;
	const first = (-(count - 1) * step) / 2;
	return {
		height: 14,
		railY: 7,
		halfWidth: PIP_RADIUS + ((count - 1) * step) / 2,
		pips: Array.from({ length: count }, (_, index: number): Pip => {
			return { x: first + index * step, y: 7, scale: 1, rotation: 0 };
		}),
		hub: false,
	};
};

/** Sizes of the graduated row, outside in and mirrored */
const GRADUATED_SCALES = [0.6, 0.8, 1.1, 1.1, 0.8, 0.6];
/** Space between the tips of neighbouring diamonds in the graduated row */
const GRADUATED_GAP = 4;

const arrangeGraduated = (): PipArrangement => {
	const widths = GRADUATED_SCALES.map((scale: number): number => {
		return PIP_RADIUS * 2 * scale;
	});
	const total =
		widths.reduce((sum: number, width: number): number => sum + width, 0) +
		GRADUATED_GAP * (widths.length - 1);
	let left = -total / 2;
	const pips = GRADUATED_SCALES.map((scale: number, index: number): Pip => {
		const width = widths[index] ?? 0;
		const pip = { x: left + width / 2, y: 8, scale, rotation: 0 };
		left += width + GRADUATED_GAP;
		return pip;
	});
	return { height: 16, railY: 8, halfWidth: total / 2, pips, hub: false };
};

/** Distance from the rosette's hub to the centre of each diamond */
const ROSETTE_RADIUS = 11;
const ROSETTE_SCALE = 0.85;
const ROSETTE_COUNT = 6;

const arrangeRosette = (): PipArrangement => {
	const centerY = 17;
	const pips = Array.from(
		{ length: ROSETTE_COUNT },
		(_, index: number): Pip => {
			const rotation = (index * 360) / ROSETTE_COUNT;
			const angle = ((rotation - 90) * Math.PI) / 180;
			return {
				x: ROSETTE_RADIUS * Math.cos(angle),
				y: centerY + ROSETTE_RADIUS * Math.sin(angle),
				scale: ROSETTE_SCALE,
				rotation,
			};
		},
	);
	return {
		height: centerY * 2,
		railY: centerY,
		halfWidth: ROSETTE_RADIUS + PIP_RADIUS * ROSETTE_SCALE,
		pips,
		hub: true,
	};
};

/**
 * Distance from the cluster's centre to each of its four tiles. One radius
 * would make the tiles share their edges; the extra unit leaves a hairline of
 * shadow between them.
 */
const CLUSTER_OFFSET = PIP_RADIUS + 1;
/** Distance from the cluster's centre to each outrider */
const OUTRIDER_OFFSET = 28;
const OUTRIDER_SCALE = 0.85;

const arrangeCluster = (): PipArrangement => {
	const centerY = 14;
	const tile = (x: number, y: number): Pip => {
		return { x, y: centerY + y, scale: 1, rotation: 0 };
	};
	const outrider = (x: number): Pip => {
		return { x, y: centerY, scale: OUTRIDER_SCALE, rotation: 0 };
	};
	return {
		height: centerY * 2,
		railY: centerY,
		halfWidth: OUTRIDER_OFFSET + PIP_RADIUS * OUTRIDER_SCALE,
		pips: [
			outrider(-OUTRIDER_OFFSET),
			tile(0, -CLUSTER_OFFSET),
			tile(-CLUSTER_OFFSET, 0),
			tile(CLUSTER_OFFSET, 0),
			tile(0, CLUSTER_OFFSET),
			outrider(OUTRIDER_OFFSET),
		],
		hub: false,
	};
};

/** How each layout places an artifact's six diamonds */
const ARTIFACT_ARRANGEMENTS: Record<PipLayout, () => PipArrangement> = {
	ROW: (): PipArrangement => arrangeRow(6),
	GRADUATED: arrangeGraduated,
	ROSETTE: arrangeRosette,
	CLUSTER: arrangeCluster,
};

/** The layout an artifact's diamonds take when nothing asks for another */
export const DEFAULT_ARTIFACT_PIPS: PipLayout = "CLUSTER";

/** Where an artifact's six diamonds sit in the given layout */
export const arrangeArtifactPips = (layout: PipLayout): PipArrangement => {
	return ARTIFACT_ARRANGEMENTS[layout]();
};
