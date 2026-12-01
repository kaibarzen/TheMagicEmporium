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

/** Flying speed (px/s) */
const SPEED: Range = [10, 24];

/** Seconds a wanderer stays on the card */
const LIFESPAN: Range = [5, 11];

/** Seconds a wanderer takes to fade in and out */
const FADE = 1.2;

/** Strongest turn (radians/s) of a wanderer's meandering */
const MEANDER = 1.1;

/** Share of the gap to the card's middle a stray wanderer turns each second */
const HOMING = 3;

/**
 * Drifts over the whole card on winding paths, fading in and out. A
 * wanderer that strays to the edge turns back toward the middle.
 */
export const wander: MoverFactory = (
	width: number,
	height: number,
	size: number,
	scattered: boolean,
): Mover => {
	const margin = Math.min(size, width / 2, height / 2);
	const speed = between(SPEED);
	const lifespan = between(LIFESPAN);
	const slowPhase = Math.random() * Math.PI * 2;
	const quickPhase = Math.random() * Math.PI * 2;
	let x = margin + Math.random() * (width - 2 * margin);
	let y = margin + Math.random() * (height - 2 * margin);
	let heading = Math.random() * Math.PI * 2;
	let age = scattered ? Math.random() * lifespan : 0;

	const strayed = (): boolean => {
		return (
			x < margin || x > width - margin || y < margin || y > height - margin
		);
	};

	return {
		step: (dt: number): boolean => {
			age += dt;
			if (age >= lifespan) {
				return false;
			}
			const meander =
				Math.sin(age * 0.7 + slowPhase) * MEANDER +
				Math.sin(age * 1.9 + quickPhase) * MEANDER * 0.5;
			heading += meander * dt;
			if (strayed()) {
				const home = facing(width / 2 - x, height / 2 - y);
				heading = turnToward(heading, home, HOMING * dt);
			}
			x += Math.sin(heading) * speed * dt;
			y -= Math.cos(heading) * speed * dt;
			return true;
		},
		pose: () => {
			return {
				x,
				y,
				angle: heading,
				alpha: lifeAlpha(age, lifespan, FADE, FADE),
				...FLAT,
			};
		},
	};
};
