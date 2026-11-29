export const ORBIT_RADIUS = 160;
export const SVG_HALF = ORBIT_RADIUS + 20;

/**
 * Distance from an orbit item's center to where its tooltip attaches when it
 * grows outward, far enough to clear the thumbnail and its name
 */
const OUTWARD_DISTANCE = 100;

/**
 * Distances from an item's center to its thumbnail's top edge and to the
 * bottom of its name (up to four lines for long names), plus a small gap
 */
const ABOVE_DISTANCE = 52;
const BELOW_DISTANCE = 104;

/**
 * Space kept free between a tooltip and the edge of the window
 */
const VIEWPORT_MARGIN = 8;

export interface OrbitPosition {
	x: number;
	y: number;
}

/**
 * One way to attach a tooltip: `x`/`y` is the anchor point in orbit space,
 * `dx`/`dy` the unit direction the card grows in. Cards above or below an
 * item may slide sideways to stay on screen without covering the item.
 */
export interface TooltipPlacement {
	x: number;
	y: number;
	dx: number;
	dy: number;
	canShiftX: boolean;
}

/**
 * Size of the rendered card and where orbit space sits on the page, all in
 * page pixels except `scale`, which converts orbit pixels into page pixels
 */
export interface TooltipMeasurement {
	originX: number;
	originY: number;
	scale: number;
	width: number;
	height: number;
	viewportWidth: number;
	viewportHeight: number;
}

export interface ResolvedTooltipPlacement {
	placement: TooltipPlacement;
	/**
	 * Sideways correction in orbit pixels
	 */
	shiftX: number;
}

/**
 * Spreads `total` items evenly around the orbit, starting at the top
 */
export const computeOrbitPosition = (
	index: number,
	total: number,
): OrbitPosition => {
	const angle = -Math.PI / 2 + ((2 * Math.PI) / total) * index;
	return {
		x: ORBIT_RADIUS * Math.cos(angle),
		y: ORBIT_RADIUS * Math.sin(angle),
	};
};

/**
 * The point of the card that sits on the anchor, as a fraction of its size:
 * the edge facing the hovered item
 */
export const anchorOrigin = (direction: number): number => {
	return 0.5 - 0.5 * direction;
};

/**
 * Candidate placements in order of preference: away from the orbit's center,
 * then above or below the item on the same side, then the opposite side
 */
export const computeTooltipPlacements = (
	position: OrbitPosition,
): TooltipPlacement[] => {
	const dx = position.x / ORBIT_RADIUS;
	const dy = position.y / ORBIT_RADIUS;
	const above: TooltipPlacement = {
		x: position.x,
		y: position.y - ABOVE_DISTANCE,
		dx: 0,
		dy: -1,
		canShiftX: true,
	};
	const below: TooltipPlacement = {
		x: position.x,
		y: position.y + BELOW_DISTANCE,
		dx: 0,
		dy: 1,
		canShiftX: true,
	};
	const outward: TooltipPlacement = {
		x: position.x + dx * OUTWARD_DISTANCE,
		y: position.y + dy * OUTWARD_DISTANCE,
		dx,
		dy,
		canShiftX: false,
	};
	return dy > 0 ? [outward, below, above] : [outward, above, below];
};

interface CardBounds {
	left: number;
	top: number;
	right: number;
	bottom: number;
}

const measureBounds = (
	placement: TooltipPlacement,
	measurement: TooltipMeasurement,
): CardBounds => {
	const left =
		measurement.originX +
		placement.x * measurement.scale -
		anchorOrigin(placement.dx) * measurement.width;
	const top =
		measurement.originY +
		placement.y * measurement.scale -
		anchorOrigin(placement.dy) * measurement.height;
	return {
		left,
		top,
		right: left + measurement.width,
		bottom: top + measurement.height,
	};
};

/**
 * Page pixels a card has to slide sideways to stay inside the window
 */
const horizontalCorrection = (
	bounds: CardBounds,
	measurement: TooltipMeasurement,
): number => {
	if (bounds.left < VIEWPORT_MARGIN) {
		return VIEWPORT_MARGIN - bounds.left;
	}
	const maxRight = measurement.viewportWidth - VIEWPORT_MARGIN;
	if (bounds.right > maxRight) {
		return maxRight - bounds.right;
	}
	return 0;
};

const fitsVertically = (
	bounds: CardBounds,
	measurement: TooltipMeasurement,
): boolean => {
	return (
		bounds.top >= VIEWPORT_MARGIN &&
		bounds.bottom <= measurement.viewportHeight - VIEWPORT_MARGIN
	);
};

/**
 * Picks the first placement that keeps the card on screen, sliding cards
 * above or below the item sideways where needed. When nothing fits, the
 * first sliding placement is the least bad.
 */
export const chooseTooltipPlacement = (
	placements: TooltipPlacement[],
	measurement: TooltipMeasurement,
): ResolvedTooltipPlacement => {
	for (const placement of placements) {
		const bounds = measureBounds(placement, measurement);
		const correction = horizontalCorrection(bounds, measurement);
		if (!fitsVertically(bounds, measurement)) {
			continue;
		}
		if (correction === 0) {
			return { placement, shiftX: 0 };
		}
		if (placement.canShiftX) {
			return { placement, shiftX: correction / measurement.scale };
		}
	}
	const fallback =
		placements.find((placement) => placement.canShiftX) ?? placements[0];
	const correction = horizontalCorrection(
		measureBounds(fallback, measurement),
		measurement,
	);
	return {
		placement: fallback,
		shiftX: fallback.canShiftX ? correction / measurement.scale : 0,
	};
};
