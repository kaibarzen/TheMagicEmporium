import type { JSX } from "react";
import { Circles } from "./Circles";
import styles from "./Envelope.module.css";
import { Orbit } from "./Orbit";
import { OrbitalPosition } from "./OrbitalPosition";
import { Sunburst } from "./Sunburst";

export interface OrbitalCoord {
	readonly x: number;
	readonly y: number;
}

export interface EnvelopeProps {
	orbitalPositions?: readonly OrbitalCoord[];
}

/**
 * The decorative sun artwork behind the envelope input: rings, sunburst,
 * orbiting diamonds and the orbit trails of the wish planets. It never takes
 * input and is never raised, so it stays beneath the wish planets.
 */
export const Envelope = (props: EnvelopeProps): JSX.Element => (
	<div className={styles.root}>
		<Circles />
		{props.orbitalPositions && (
			<svg
				aria-hidden="true"
				className={styles.orbits}
				viewBox="-500 -500 1000 1000"
			>
				{props.orbitalPositions.map((pos, i) => (
					<OrbitalPosition
						key={i}
						x={pos.x}
						y={pos.y}
						id={`tg${i}`}
						index={i}
					/>
				))}
			</svg>
		)}
		<Sunburst />
		<div className={styles.diamondsLayer}>
			<Orbit />
		</div>
	</div>
);
