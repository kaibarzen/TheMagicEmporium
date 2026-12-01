import {
	between,
	FLAT,
	type Mover,
	type MoverFactory,
	type Range,
} from "./mover";

/** Mean speed (px/s) across the card */
const SPEED: Range = [60, 120];

/** How much the wind's strength rises and falls around the mean, as a share of it */
const GUSTINESS = 0.55;

/** How fast the gusts come (radians/s of the wind's wave) */
const GUST_RATE: Range = [0.9, 1.6];

/** Up-and-down bob (px) and its speed (radians/s) */
const BOB: Range = [6, 22];
const BOB_RATE: Range = [1.2, 2.6];

/** Tumbling spin (radians/s), in a random direction */
const SPIN: Range = [1, 4];

/** Share of the card's width at either side where a sprite fades in and out */
const EDGE_FADE = 0.12;

/**
 * Blows across the card from left to right in gusts, speeding up and
 * slowing down, bobbing and tumbling as it goes
 */
export const gust: MoverFactory = (
	width: number,
	height: number,
	size: number,
	scattered: boolean,
): Mover => {
	const travel = width + 2 * size;
	const speed = between(SPEED);
	const gustRate = between(GUST_RATE);
	const bob = between(BOB);
	const bobRate = between(BOB_RATE);
	const spin = between(SPIN) * (Math.random() < 0.5 ? 1 : -1);
	const phase = Math.random() * Math.PI * 2;
	const baseline = Math.random() * height;
	const turn = Math.random() * Math.PI * 2;
	const fade = Math.max(1, width * EDGE_FADE);
	let progress = scattered ? Math.random() * travel : 0;
	let age = 0;

	return {
		step: (dt: number): boolean => {
			age += dt;
			const wind = 1 + GUSTINESS * Math.sin(age * gustRate + phase);
			progress += speed * wind * dt;
			return progress < travel;
		},
		pose: () => {
			const x = progress - size;
			return {
				x,
				y: baseline + Math.sin(age * bobRate + phase) * bob,
				angle: turn + spin * age,
				alpha: Math.max(
					0,
					Math.min(1, (x + size) / fade, (width + size - x) / fade),
				),
				...FLAT,
			};
		},
	};
};
