import {
	between,
	facing,
	lifeAlpha,
	type Mover,
	type MoverFactory,
	type Range,
} from "./mover";

/** Width of the ring as a share of the canvas's width, before each sprite's own spread */
const RING_WIDTH = 0.42;

/** How flat the tilted ring looks: its height against its width */
const TILT = 0.3;

/** Each sprite's ring against the shared one, so they don't all follow one line */
const SPREAD: Range = [0.85, 1.1];

/** Turning speed (radians/s); every sprite turns the same way */
const SPEED: Range = [0.45, 1];

/** Up-and-down bob (px) and its speed (radians/s) */
const BOB = 4;
const BOB_RATE = 1.7;

/** Size and opacity at the far side of the ring, against the near side */
const FAR_SCALE = 0.7;
const FAR_ALPHA = 0.55;

/** Seconds a sprite stays on the ring, and fades in and out */
const LIFESPAN: Range = [10, 20];
const FADE = 1;

/**
 * Circles the middle of its canvas on a tilted ring, passing behind the
 * middle on the far half and in front of it on the near half, smaller and
 * dimmer far away. Its canvas is centred on the header art.
 */
export const orbit: MoverFactory = (
	width: number,
	height: number,
	_size: number,
	scattered: boolean,
): Mover => {
	const radiusX = width * RING_WIDTH * between(SPREAD);
	const radiusY = radiusX * TILT;
	const speed = between(SPEED);
	const phase = Math.random() * Math.PI * 2;
	const lifespan = between(LIFESPAN);
	let turn = Math.random() * Math.PI * 2;
	let age = scattered ? Math.random() * lifespan : 0;

	return {
		step: (dt: number): boolean => {
			age += dt;
			turn += speed * dt;
			return age < lifespan;
		},
		pose: () => {
			// sin > 0 is the near half, below the middle; sin < 0 the far half
			const near = Math.sin(turn);
			const nearness = (near + 1) / 2;
			return {
				x: width / 2 + Math.cos(turn) * radiusX,
				y: height / 2 + near * radiusY + Math.sin(age * BOB_RATE + phase) * BOB,
				angle: facing(-Math.sin(turn) * radiusX, Math.cos(turn) * radiusY),
				alpha:
					lifeAlpha(age, lifespan, FADE, FADE) *
					(FAR_ALPHA + (1 - FAR_ALPHA) * nearness),
				scale: FAR_SCALE + (1 - FAR_SCALE) * nearness,
				behind: near < 0,
			};
		},
	};
};
