import { between, type Mover, type MoverFactory, type Range } from "./mover";

/** Seconds a sprout takes to grow in, to stay, and to shrink away */
const GROW: Range = [0.5, 0.9];
const STAY: Range = [2, 5];
const SHRINK: Range = [0.4, 0.7];

/** How far in from the border a sprout may grow, as a share of the card's shorter side */
const REACH = 0.12;

/** Sway (radians) and its speed (radians/s) while a sprout stays */
const SWAY = 0.06;
const SWAY_RATE = 1.6;

/** How far a sprout overshoots its size as it pops in, before settling */
const OVERSHOOT = 1.70158;

/** Ease out with a small overshoot, so a sprout pops in and settles (0..1 → 0..1) */
export const popIn = (progress: number): number => {
	const t = progress - 1;
	return 1 + (OVERSHOOT + 1) * t ** 3 + OVERSHOOT * t ** 2;
};

/** One side of the card a sprout grows out of, and the way it grows from there */
interface Side {
	/** A spot on this side for a canvas of the given size, `depth` px in from it */
	at: (width: number, height: number, depth: number) => [number, number];
	/** The turn that points a sprite painted facing up away from this side */
	angle: number;
}

const SIDES: readonly Side[] = [
	{
		at: (width: number, height: number, depth: number): [number, number] => {
			return [Math.random() * width, height - depth];
		},
		angle: 0,
	},
	{
		at: (width: number, _height: number, depth: number): [number, number] => {
			return [Math.random() * width, depth];
		},
		angle: Math.PI,
	},
	{
		at: (_width: number, height: number, depth: number): [number, number] => {
			return [depth, Math.random() * height];
		},
		angle: Math.PI / 2,
	},
	{
		at: (width: number, height: number, depth: number): [number, number] => {
			return [width - depth, Math.random() * height];
		},
		angle: -Math.PI / 2,
	},
];

/**
 * Grows out of the card's border at a random spot, pointing away from it, so
 * a sprite painted facing up stands on the border it grows from. It pops in,
 * sways a little while it stays, then shrinks away.
 */
export const sprout: MoverFactory = (
	width: number,
	height: number,
	size: number,
	scattered: boolean,
): Mover => {
	const side = SIDES[Math.floor(Math.random() * SIDES.length)];
	const depth = size / 2 + Math.random() * REACH * Math.min(width, height);
	const spot = side.at(width, height, depth);
	const grow = between(GROW);
	const stay = between(STAY);
	const shrink = between(SHRINK);
	const lifespan = grow + stay + shrink;
	const phase = Math.random() * Math.PI * 2;
	let age = scattered ? Math.random() * lifespan : 0;

	const scale = (): number => {
		if (age < grow) {
			return popIn(age / grow);
		}
		if (age < grow + stay) {
			return 1;
		}
		return Math.max(0, 1 - (age - grow - stay) / shrink);
	};

	return {
		step: (dt: number): boolean => {
			age += dt;
			return age < lifespan;
		},
		pose: () => {
			return {
				x: spot[0],
				y: spot[1],
				angle: side.angle + Math.sin(age * SWAY_RATE + phase) * SWAY,
				alpha: Math.min(1, age / (grow / 2)),
				scale: scale(),
				behind: false,
			};
		},
	};
};
