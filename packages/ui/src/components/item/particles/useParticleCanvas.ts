import { type RefObject, useEffect, useMemo } from "react";
import { REDUCED_MOTION_QUERY } from "../tilt/tilt";
import { NO_TINT, type Rgb, readTint } from "./particleTint";

/** How one kind of particle is born, moves and is drawn */
export interface ParticleSystem<P> {
	/**
	 * A new particle for a canvas of the given size. `scattered` particles
	 * start anywhere along their path, so the canvas is full from the first frame.
	 */
	spawn: (width: number, height: number, scattered: boolean) => P;
	/** Advances the particle by `dt` seconds; false once it has died */
	step: (particle: P, dt: number) => boolean;
	/**
	 * Draws the particle. `tint` is the canvas's CSS colour, which follows
	 * the card's accent; it stays white unless the system is `tinted`.
	 */
	draw: (ctx: CanvasRenderingContext2D, particle: P, tint: Rgb) => void;
	/** True when draw uses the tint, so the canvas keeps reading it */
	tinted: boolean;
}

/** The two stacked canvases a layered system draws on, behind and in front of something */
export type ParticleLayer = "BACK" | "FRONT";

/** A system whose particles pass behind and in front of something between two canvases */
export interface LayeredParticleSystem<P> extends ParticleSystem<P> {
	/** The canvas the particle is drawn on this frame */
	layer: (particle: P) => ParticleLayer;
}

/** Longest step (s) a single frame may take, so a background tab does not teleport particles */
const MAX_STEP = 0.05;

/** Seconds between reads of the tint, often enough to follow a colour cycle */
const TINT_INTERVAL = 0.25;

/** One canvas the loop draws on and the particles it gets each frame */
interface Surface<P> {
	ref: RefObject<HTMLCanvasElement | null>;
	/** Whether the particle is drawn on this canvas this frame */
	holds: (particle: P) => boolean;
}

/**
 * Runs `amount` particles of `system`, replacing each one as it dies, and
 * draws each on whichever surface holds it. The canvases are stacked at the
 * same size: the first one's CSS size sets everyone's size at the device
 * pixel ratio, and a tinted system reads its colour. When the viewer prefers
 * reduced motion it draws one still frame instead.
 */
const useParticleLoop = <P>(
	surfaces: readonly Surface<P>[],
	system: ParticleSystem<P>,
	amount: number,
): void => {
	useEffect(() => {
		const canvases: HTMLCanvasElement[] = [];
		const contexts: CanvasRenderingContext2D[] = [];
		for (const surface of surfaces) {
			const canvas = surface.ref.current;
			const ctx = canvas?.getContext("2d") ?? null;
			if (!canvas || !ctx) {
				return;
			}
			canvases.push(canvas);
			contexts.push(ctx);
		}
		const sizer = canvases[0];

		let width = 0;
		let height = 0;
		let particles: P[] = [];
		let tint = NO_TINT;
		let sinceTint = 0;

		const readSystemTint = (): void => {
			if (system.tinted) {
				tint = readTint(sizer);
			}
		};

		const draw = (): void => {
			surfaces.forEach((surface, index) => {
				const ctx = contexts[index];
				ctx.clearRect(0, 0, width, height);
				for (const particle of particles) {
					if (surface.holds(particle)) {
						system.draw(ctx, particle, tint);
					}
				}
			});
		};

		const resize = (): void => {
			const rect = sizer.getBoundingClientRect();
			const dpr = window.devicePixelRatio || 1;
			const resized = rect.width !== width || rect.height !== height;
			width = rect.width;
			height = rect.height;
			canvases.forEach((canvas, index) => {
				canvas.width = Math.round(width * dpr);
				canvas.height = Math.round(height * dpr);
				contexts[index].setTransform(dpr, 0, 0, dpr, 0, 0);
			});
			if (resized) {
				particles = Array.from({ length: amount }, () =>
					system.spawn(width, height, true),
				);
			}
			draw();
		};

		readSystemTint();
		resize();
		const observer = new ResizeObserver(resize);
		observer.observe(sizer);

		if (window.matchMedia(REDUCED_MOTION_QUERY).matches) {
			return (): void => {
				observer.disconnect();
			};
		}

		let last = performance.now();
		let frame = 0;
		const tick = (now: number): void => {
			const dt = Math.min(MAX_STEP, (now - last) / 1000);
			last = now;
			sinceTint += dt;
			if (sinceTint >= TINT_INTERVAL) {
				sinceTint = 0;
				readSystemTint();
			}
			for (let i = 0; i < particles.length; i++) {
				if (!system.step(particles[i], dt)) {
					particles[i] = system.spawn(width, height, false);
				}
			}
			draw();
			frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);

		return (): void => {
			cancelAnimationFrame(frame);
			observer.disconnect();
		};
	}, [surfaces, system, amount]);
};

const always = (): boolean => {
	return true;
};

/**
 * Runs `amount` particles of `system` on the canvas, replacing each one as it
 * dies. The canvas follows its own CSS size at the device pixel ratio, and a
 * tinted system its CSS colour. When the viewer prefers reduced motion it
 * draws one still frame instead.
 */
export const useParticleCanvas = <P>(
	canvasRef: RefObject<HTMLCanvasElement | null>,
	system: ParticleSystem<P>,
	amount: number,
): void => {
	// Memoised, so the loop only restarts when its inputs change
	const surfaces = useMemo(() => {
		return [{ ref: canvasRef, holds: always }];
	}, [canvasRef]);
	useParticleLoop(surfaces, system, amount);
};

/**
 * Runs `amount` particles of `system` across two stacked canvases of the same
 * size, drawing each particle on the layer it is on this frame, so it can
 * pass behind something on the back canvas and in front of it on the front
 * one. Otherwise it works like useParticleCanvas; the back canvas sets the size.
 */
export const useLayeredParticleCanvas = <P>(
	backRef: RefObject<HTMLCanvasElement | null>,
	frontRef: RefObject<HTMLCanvasElement | null>,
	system: LayeredParticleSystem<P>,
	amount: number,
): void => {
	// Memoised, so the loop only restarts when its inputs change
	const surfaces = useMemo(() => {
		return [
			{
				ref: backRef,
				holds: (particle: P): boolean => system.layer(particle) === "BACK",
			},
			{
				ref: frontRef,
				holds: (particle: P): boolean => system.layer(particle) === "FRONT",
			},
		];
	}, [backRef, frontRef, system]);
	useParticleLoop(surfaces, system, amount);
};
