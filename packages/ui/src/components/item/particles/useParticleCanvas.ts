import { type RefObject, useEffect } from "react";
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

/** Longest step (s) a single frame may take, so a background tab does not teleport particles */
const MAX_STEP = 0.05;

/** Seconds between reads of the tint, often enough to follow a colour cycle */
const TINT_INTERVAL = 0.25;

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
	useEffect(() => {
		const canvas = canvasRef.current;
		const ctx = canvas?.getContext("2d") ?? null;
		if (!canvas || !ctx) {
			return;
		}

		let width = 0;
		let height = 0;
		let particles: P[] = [];
		let tint = NO_TINT;
		let sinceTint = 0;

		const readSystemTint = (): void => {
			if (system.tinted) {
				tint = readTint(canvas);
			}
		};

		const draw = (): void => {
			ctx.clearRect(0, 0, width, height);
			for (const particle of particles) {
				system.draw(ctx, particle, tint);
			}
		};

		const resize = (): void => {
			const rect = canvas.getBoundingClientRect();
			const dpr = window.devicePixelRatio || 1;
			const resized = rect.width !== width || rect.height !== height;
			width = rect.width;
			height = rect.height;
			canvas.width = Math.round(width * dpr);
			canvas.height = Math.round(height * dpr);
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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
		observer.observe(canvas);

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
	}, [canvasRef, system, amount]);
};
