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

/** How a wandering sprite winds over the card */
export interface WanderStyle {
	/** Travel speed (px/s) */
	speed: Range;
	/** Seconds it stays on the card */
	lifespan: Range;
	/** Seconds it takes to fade in and out */
	fade: number;
	/** Strongest turn (radians/s) of its meandering */
	meander: number;
	/** Share of the gap to the card's middle a stray sprite turns each second */
	homing: number;
}

/** Fireflies, moths and motes: flit about on tight, winding paths */
export const WANDER: WanderStyle = {
	speed: [10, 24],
	lifespan: [5, 11],
	fade: 1.2,
	meander: 1.1,
	homing: 3,
};

/** Fish and whales: glide slowly on long, gentle curves */
export const SWIM: WanderStyle = {
	speed: [4, 9],
	lifespan: [10, 18],
	fade: 2,
	meander: 0.4,
	homing: 2,
};

/**
 * Drifts over the whole card on winding paths, fading in and out. A sprite
 * that strays to the edge turns back toward the middle.
 */
export const wander = (style: WanderStyle): MoverFactory => {
	return (
		width: number,
		height: number,
		size: number,
		scattered: boolean,
	): Mover => {
		const margin = Math.min(size, width / 2, height / 2);
		const speed = between(style.speed);
		const lifespan = between(style.lifespan);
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
					Math.sin(age * 0.7 + slowPhase) * style.meander +
					Math.sin(age * 1.9 + quickPhase) * style.meander * 0.5;
				heading += meander * dt;
				if (strayed()) {
					const home = facing(width / 2 - x, height / 2 - y);
					heading = turnToward(heading, home, style.homing * dt);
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
					alpha: lifeAlpha(age, lifespan, style.fade, style.fade),
					...FLAT,
				};
			},
		};
	};
};
