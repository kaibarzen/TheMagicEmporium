import {
	between,
	FLAT,
	type Mover,
	type MoverFactory,
	type Range,
} from "./mover";

/** How a drifting sprite travels across the card */
export interface DriftStyle {
	/** 1 drifts down from the top, -1 up from the bottom */
	direction: 1 | -1;
	/** Travel speed (px/s) */
	speed: Range;
	/** Side-to-side sway (px) and its speed (radians/s) */
	sway: Range;
	swayRate: Range;
	/** Rock back and forth in step with the sway (radians) */
	tumble: number;
	/** Steady spin (radians/s), in a random direction */
	spin: Range;
	/** True starts every sprite at a random turn; false keeps them upright */
	turned: boolean;
}

/** Petals, leaves and ash: fall at a fair pace, swaying and tumbling */
export const FALL: DriftStyle = {
	direction: 1,
	speed: [22, 45],
	sway: [8, 26],
	swayRate: [0.8, 1.8],
	tumble: 0.6,
	spin: [0, 0.6],
	turned: true,
};

/** Bubbles and souls: rise slowly, swaying gently and staying upright */
export const RISE: DriftStyle = {
	direction: -1,
	speed: [12, 28],
	sway: [4, 14],
	swayRate: [0.6, 1.4],
	tumble: 0.15,
	spin: [0, 0],
	turned: false,
};

/** Seconds a newly entered sprite takes to fade in */
const ENTRY_FADE = 0.6;

/** Share of the card's height before the far edge where a sprite fades out */
const EXIT_FADE = 0.18;

/**
 * Crosses the card from one edge to the other, entering from just beyond
 * it and swaying as it goes, then fades out before it leaves
 */
export const drift = (style: DriftStyle): MoverFactory => {
	return (
		width: number,
		height: number,
		size: number,
		scattered: boolean,
	): Mover => {
		const origin = Math.random() * width;
		const travel = height + 2 * size;
		const speed = between(style.speed);
		const sway = between(style.sway);
		const swayRate = between(style.swayRate);
		const phase = Math.random() * Math.PI * 2;
		const spin = between(style.spin) * (Math.random() < 0.5 ? 1 : -1);
		const turn = style.turned ? Math.random() * Math.PI * 2 : 0;
		const exitFade = Math.max(1, height * EXIT_FADE);
		let progress = scattered ? Math.random() * travel : 0;
		let age = scattered ? ENTRY_FADE : 0;

		const swing = (): number => {
			return Math.sin(age * swayRate + phase);
		};

		return {
			step: (dt: number): boolean => {
				age += dt;
				progress += speed * dt;
				return progress < travel;
			},
			pose: () => {
				const entered = Math.min(1, age / ENTRY_FADE);
				const leaving = Math.min(1, (travel - progress) / exitFade);
				return {
					x: origin + swing() * sway,
					y: style.direction === 1 ? progress - size : height + size - progress,
					angle: turn + swing() * style.tumble + spin * age,
					alpha: Math.max(0, entered * leaving),
					...FLAT,
				};
			},
		};
	};
};
