import {
	between,
	FLAT,
	type Mover,
	type MoverFactory,
	type Range,
} from "./mover";

/** Seconds a drop takes to swell on the border before it lets go */
const SWELL: Range = [0.8, 2.6];

/** Smallest a drop is when it starts to swell, against its full size */
const BUD = 0.25;

/** How fast a falling drop speeds up (px/s²) */
const GRAVITY = 420;

/** How far a drop falls before it fades, as a share of the card's height */
const FALL: Range = [0.3, 0.85];

/** Seconds a drop takes to fade once it has fallen far enough */
const FADE = 0.35;

/**
 * Swells on the top border at a random spot, lets go and falls faster and
 * faster, then fades partway down the card. Drops hang straight, so paint
 * them with their tip up.
 */
export const drip: MoverFactory = (
	width: number,
	height: number,
	size: number,
	scattered: boolean,
): Mover => {
	const x = size / 2 + Math.random() * Math.max(0, width - size);
	const top = size / 2;
	const swell = between(SWELL);
	const fall = between(FALL) * height;
	// Time a drop takes to fall `fall` px from rest, then fade
	const falling = Math.sqrt((2 * fall) / GRAVITY);
	const lifespan = swell + falling + FADE;
	let age = scattered ? Math.random() * lifespan : 0;

	return {
		step: (dt: number): boolean => {
			age += dt;
			return age < lifespan;
		},
		pose: () => {
			if (age < swell) {
				const grown = age / swell;
				return {
					x,
					y: top,
					angle: 0,
					alpha: Math.min(1, grown * 3),
					scale: BUD + (1 - BUD) * grown,
					behind: false,
				};
			}
			const fell = age - swell;
			const fading = Math.max(0, fell - falling);
			return {
				x,
				y: top + 0.5 * GRAVITY * fell ** 2,
				angle: 0,
				alpha: Math.max(0, 1 - fading / FADE),
				...FLAT,
			};
		},
	};
};
