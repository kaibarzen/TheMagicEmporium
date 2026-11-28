import type { ColorCycle } from "@tme/shared/src/types/itemAppearance";
import styles from "./colorCycle.module.css";

/** How far every cycle is through its loop, run by COLOR_CYCLE_CLASS */
const PHASE = "var(--cycle-phase)";

/** Grey the metal is tempered with, so the frame still reads as metal */
const METAL_GREY = "#8b8b8b 30%";

/**
 * How much of the colour after step `index` shows at the current phase: none before
 * the step starts, all of it once the step is over.
 */
const stepWeight = (steps: number, index: number): string => {
	return `calc(clamp(0, ${PHASE} * ${steps} - ${index}, 1) * 100%)`;
};

/**
 * The accent colour for a cycle, following it as the phase runs from 0 to 1.
 * Each colour is mixed over the one before it once its step comes up, ending
 * back on the first so the loop is seamless. Only resolves inside an element
 * with COLOR_CYCLE_CLASS, which runs the phase.
 */
export const cycleAccent = (cycle: ColorCycle): string => {
	const loop = [...cycle.slice(1), cycle[0]];
	return loop.reduce((color: string, stop: string, index: number): string => {
		const weight = stepWeight(cycle.length, index);
		return `color-mix(in oklch, ${color}, ${stop} ${weight})`;
	}, cycle[0]);
};

/**
 * The metal's base colour for a cycle: in step with the accent, tempered
 * toward grey. Only resolves inside an element with
 * COLOR_CYCLE_CLASS.
 */
export const cycleMetal = (cycle: ColorCycle): string => {
	return `color-mix(in oklch, ${cycleAccent(cycle)}, ${METAL_GREY})`;
};

/** Runs the cycle phase on an element and everything inside it */
export const COLOR_CYCLE_CLASS = styles.cycle;
