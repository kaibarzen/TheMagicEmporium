/**
 * Geometry for the glowing cracks on an artifact's frame. GEMS spreads
 * fractures from each corner gem along the two edges it sits on, as if the
 * gems are too strong for their settings.
 *
 * Every crack is a filled shape that tapers from wide where it breaks to a
 * point where it ends. Laid out in pixels for the card's actual size and
 * seeded, so one item always cracks the same way.
 */

import type { CrackStyle } from "@tme/shared/src/types/itemAppearance";
import { seededRandom } from "../background/seededRandom";

/** Stretch of border left uncracked at each corner, where the ornaments sit (px) */
const CORNER_CLEARANCE = 64;

export interface Crack {
	/** Closed SVG path of the tapered crack */
	d: string;
}

type Random = () => number;

interface Point {
	x: number;
	y: number;
}

/** One side of the card, walked clockwise */
interface Edge {
	origin: Point;
	/** Unit step along the edge */
	along: Point;
	/** Unit step into the card */
	inward: Point;
	length: number;
}

/** A point on a crack, measured along its edge and in from it (px) */
interface EdgePoint {
	along: number;
	depth: number;
}

const between = (random: Random, min: number, max: number): number => {
	return min + random() * (max - min);
};

const clamp = (value: number, min: number, max: number): number => {
	return Math.min(max, Math.max(min, value));
};

const edgesOf = (width: number, height: number): Edge[] => {
	return [
		{
			origin: { x: 0, y: 0 },
			along: { x: 1, y: 0 },
			inward: { x: 0, y: 1 },
			length: width,
		},
		{
			origin: { x: width, y: 0 },
			along: { x: 0, y: 1 },
			inward: { x: -1, y: 0 },
			length: height,
		},
		{
			origin: { x: width, y: height },
			along: { x: -1, y: 0 },
			inward: { x: 0, y: -1 },
			length: width,
		},
		{
			origin: { x: 0, y: height },
			along: { x: 0, y: -1 },
			inward: { x: 1, y: 0 },
			length: height,
		},
	];
};

const toCard = (edge: Edge, point: EdgePoint): Point => {
	return {
		x: edge.origin.x + edge.along.x * point.along + edge.inward.x * point.depth,
		y: edge.origin.y + edge.along.y * point.along + edge.inward.y * point.depth,
	};
};

/**
 * The outline of a crack through `points`, `width` px wide at the first point
 * and narrowing to nothing at the last.
 */
export const taper = (points: Point[], width: number): string => {
	const last = points.length - 1;
	const left: Point[] = [];
	const right: Point[] = [];
	points.forEach((point: Point, index: number): void => {
		const before = points[Math.max(0, index - 1)];
		const after = points[Math.min(last, index + 1)];
		const dx = after.x - before.x;
		const dy = after.y - before.y;
		const length = Math.hypot(dx, dy) || 1;
		const half = (width * (1 - index / last) ** 0.8) / 2;
		left.push({
			x: point.x - (dy / length) * half,
			y: point.y + (dx / length) * half,
		});
		right.push({
			x: point.x + (dy / length) * half,
			y: point.y - (dx / length) * half,
		});
	});
	const outline = [...left, ...right.reverse()];
	return `${outline
		.map((point: Point, index: number): string => {
			return `${index === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
		})
		.join(" ")} Z`;
};

/** A short crack forking off `from`, deeper into the card */
const branchFrom = (
	random: Random,
	edge: Edge,
	from: EdgePoint,
	direction: number,
): Point[] => {
	const points: EdgePoint[] = [from];
	let current = from;
	for (let step = 0; step < 3; step++) {
		current = {
			along: current.along + direction * between(random, 3, 6),
			depth: Math.max(0.5, current.depth + between(random, 2, 5)),
		};
		points.push(current);
	}
	return points.map((point: EdgePoint): Point => toCard(edge, point));
};

/** Fractures running along the edges from both of their corners, plus a shard into the card at each corner */
const gemCracks = (random: Random, width: number, height: number): Crack[] => {
	const cracks: Crack[] = [];
	for (const edge of edgesOf(width, height)) {
		for (const direction of [1, -1]) {
			const reach = between(random, 70, Math.min(150, edge.length * 0.3));
			const points: EdgePoint[] = [];
			let along = direction === 1 ? 9 : edge.length - 9;
			let depth = between(random, 2, 4);
			let travelled = 0;
			while (travelled < reach) {
				points.push({ along, depth });
				const step = between(random, 7, 12);
				along += direction * step;
				travelled += step;
				depth = clamp(depth + between(random, -3, 3), 1.5, 11);
			}
			cracks.push({
				d: taper(
					points.map((point) => toCard(edge, point)),
					3.2,
				),
			});

			if (random() < 0.5) {
				const fork =
					points[Math.floor(points.length * between(random, 0.3, 0.6))];
				cracks.push({
					d: taper(branchFrom(random, edge, fork, direction), 1.3),
				});
			}
		}

		// A shard breaking from the corner gem straight into the card
		if (random() < 0.6) {
			const points: EdgePoint[] = [{ along: 6, depth: 6 }];
			for (let step = 0; step < 3; step++) {
				const previous = points[points.length - 1];
				const length = between(random, 5, 8);
				const angle = Math.PI / 4 + between(random, -0.35, 0.35);
				points.push({
					along: previous.along + Math.cos(angle) * length,
					depth: previous.depth + Math.sin(angle) * length,
				});
			}
			cracks.push({
				d: taper(
					points.map((point) => toCard(edge, point)),
					2,
				),
			});
		}
	}
	return cracks;
};

const GENERATORS: Record<
	CrackStyle,
	(random: Random, width: number, height: number) => Crack[]
> = {
	GEMS: gemCracks,
};

/** The cracks for a card of the given size; none when it is too small to crack */
export const generateCracks = (
	style: CrackStyle,
	seed: string,
	width: number,
	height: number,
): Crack[] => {
	if (width <= CORNER_CLEARANCE * 2 || height <= CORNER_CLEARANCE * 2) {
		return [];
	}
	return GENERATORS[style](seededRandom(seed), width, height);
};
