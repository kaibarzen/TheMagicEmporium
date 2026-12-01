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

/** Seconds a buzzer hovers between darts */
const HOVER: Range = [0.4, 1.6];

/** Seconds one dart takes */
const DART: Range = [0.15, 0.3];

/** Length (px) of one dart */
const HOP: Range = [30, 90];

/** Jitter (px) and its speed (radians/s) while a buzzer hovers */
const JITTER = 2.5;
const JITTER_RATE = 31;

/** Seconds a buzzer stays on the card */
const LIFESPAN: Range = [6, 12];

/** Seconds a buzzer takes to fade in and out */
const FADE = 0.5;

/** Share of the gap to its new heading a buzzer turns each second */
const TURN_RATE = 14;

/** Ease in and out (0..1 → 0..1), so a dart starts and stops softly */
const smooth = (progress: number): number => {
	return progress * progress * (3 - 2 * progress);
};

/**
 * Hovers in place with a quick jitter, darts a short straight hop to a new
 * spot on the card, facing where it goes, and hovers again
 */
export const buzz: MoverFactory = (
	width: number,
	height: number,
	size: number,
	scattered: boolean,
): Mover => {
	const margin = Math.min(size, width / 2, height / 2);
	const lifespan = between(LIFESPAN);
	const phase = Math.random() * Math.PI * 2;
	let fromX = margin + Math.random() * (width - 2 * margin);
	let fromY = margin + Math.random() * (height - 2 * margin);
	let toX = fromX;
	let toY = fromY;
	let darting = false;
	let timer = between(HOVER);
	let dart = 1;
	let angle = Math.random() * Math.PI * 2;
	let age = scattered ? Math.random() * lifespan : 0;

	/** Picks the next spot one hop away, kept on the card */
	const setOff = (): void => {
		const heading = Math.random() * Math.PI * 2;
		const hop = between(HOP);
		fromX = toX;
		fromY = toY;
		toX = Math.min(
			width - margin,
			Math.max(margin, fromX + Math.sin(heading) * hop),
		);
		toY = Math.min(
			height - margin,
			Math.max(margin, fromY - Math.cos(heading) * hop),
		);
		dart = between(DART);
		timer = dart;
		darting = true;
	};

	const progress = (): number => {
		return darting ? smooth(1 - Math.max(0, timer) / dart) : 1;
	};

	return {
		step: (dt: number): boolean => {
			age += dt;
			if (age >= lifespan) {
				return false;
			}
			timer -= dt;
			if (timer <= 0) {
				if (darting) {
					darting = false;
					timer = between(HOVER);
				} else {
					setOff();
				}
			}
			if (darting && (toX !== fromX || toY !== fromY)) {
				angle = turnToward(
					angle,
					facing(toX - fromX, toY - fromY),
					TURN_RATE * dt,
				);
			}
			return true;
		},
		pose: () => {
			const done = progress();
			const jitter = darting ? 0 : JITTER;
			return {
				x:
					fromX +
					(toX - fromX) * done +
					Math.sin(age * JITTER_RATE + phase) * jitter,
				y:
					fromY +
					(toY - fromY) * done +
					Math.cos(age * JITTER_RATE * 1.3 + phase) * jitter,
				angle,
				alpha: lifeAlpha(age, lifespan, FADE, FADE),
				...FLAT,
			};
		},
	};
};
