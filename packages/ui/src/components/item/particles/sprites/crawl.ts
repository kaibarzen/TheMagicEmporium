import {
	between,
	FLAT,
	facing,
	lifeAlpha,
	type Mover,
	type MoverFactory,
	type Range,
	turnToward,
} from "./mover";

/** Walking speed (px/s) */
const SPEED: Range = [18, 42];

/** Seconds a crawler walks before it stops */
const WALK: Range = [0.6, 2.4];

/** Seconds a crawler stands still before it walks on */
const PAUSE: Range = [0.3, 1.4];

/** Chance that a crawler turns back when it sets off again */
const TURN_BACK_CHANCE = 0.3;

/** Seconds a crawler stays on the card */
const LIFESPAN: Range = [8, 16];

/** Seconds a crawler takes to fade in and out */
const FADE = 0.8;

/** Share of the gap to its new heading a crawler turns each second, so it rounds corners instead of snapping */
const TURN_RATE = 12;

/** Gap (px) between the card's edge and the nearest track */
const INSET_MARGIN = 4;

/** Extra inset (px) a crawler may roll, so crawlers don't all walk in single file */
const INSET_SPREAD = 18;

/** Side-to-side wiggle (radians) and its speed (radians/s) while a crawler walks */
const SCUTTLE_AMPLITUDE = 0.07;
const SCUTTLE_RATE = 26;

/** The rectangle a crawler walks round, inset from the card's edge */
export interface Track {
	left: number;
	top: number;
	width: number;
	height: number;
	/** Distance once round */
	length: number;
}

/** A point on a track and the direction a clockwise walker faces there */
export interface TrackPoint {
	x: number;
	y: number;
	dx: number;
	dy: number;
}

/** A track `inset` px inside a canvas of the given size */
export const createTrack = (
	width: number,
	height: number,
	inset: number,
): Track => {
	const trackWidth = Math.max(1, width - 2 * inset);
	const trackHeight = Math.max(1, height - 2 * inset);
	return {
		left: inset,
		top: inset,
		width: trackWidth,
		height: trackHeight,
		length: 2 * (trackWidth + trackHeight),
	};
};

/**
 * The point `distance` px clockwise round the track from its top-left
 * corner. Any distance works, negative or past a full lap.
 */
export const trackPoint = (track: Track, distance: number): TrackPoint => {
	let rest = ((distance % track.length) + track.length) % track.length;
	if (rest < track.width) {
		return { x: track.left + rest, y: track.top, dx: 1, dy: 0 };
	}
	rest -= track.width;
	if (rest < track.height) {
		return { x: track.left + track.width, y: track.top + rest, dx: 0, dy: 1 };
	}
	rest -= track.height;
	if (rest < track.width) {
		return {
			x: track.left + track.width - rest,
			y: track.top + track.height,
			dx: -1,
			dy: 0,
		};
	}
	rest -= track.width;
	return { x: track.left, y: track.top + track.height - rest, dx: 0, dy: -1 };
};

/** The heading of a walker at `point`, walking clockwise (1) or anticlockwise (-1) */
const headingAt = (point: TrackPoint, direction: number): number => {
	return facing(point.dx * direction, point.dy * direction);
};

/**
 * Walks along the inside of the card's border in fits and starts: it walks,
 * stops, sometimes turns back, and faces where it goes, rounding the corners
 */
export const crawl: MoverFactory = (
	width: number,
	height: number,
	size: number,
	scattered: boolean,
): Mover => {
	const track = createTrack(
		width,
		height,
		size / 2 + INSET_MARGIN + Math.random() * INSET_SPREAD,
	);
	const speed = between(SPEED);
	const lifespan = between(LIFESPAN);
	let distance = Math.random() * track.length;
	let direction = Math.random() < 0.5 ? 1 : -1;
	let walking = Math.random() < 0.5;
	let timer = between(walking ? WALK : PAUSE);
	let age = scattered ? Math.random() * lifespan : 0;
	let angle = headingAt(trackPoint(track, distance), direction);

	const switchPace = (): void => {
		walking = !walking;
		if (!walking) {
			timer = between(PAUSE);
			return;
		}
		timer = between(WALK);
		if (Math.random() < TURN_BACK_CHANCE) {
			direction = -direction;
		}
	};

	return {
		step: (dt: number): boolean => {
			age += dt;
			if (age >= lifespan) {
				return false;
			}
			timer -= dt;
			if (timer <= 0) {
				switchPace();
			}
			if (walking) {
				distance += direction * speed * dt;
			}
			const heading = headingAt(trackPoint(track, distance), direction);
			angle = turnToward(angle, heading, TURN_RATE * dt);
			return true;
		},
		pose: () => {
			const point = trackPoint(track, distance);
			const scuttle = walking
				? Math.sin(age * SCUTTLE_RATE) * SCUTTLE_AMPLITUDE
				: 0;
			return {
				x: point.x,
				y: point.y,
				angle: angle + scuttle,
				alpha: lifeAlpha(age, lifespan, FADE, FADE),
				...FLAT,
			};
		},
	};
};
