import { type JSX, useRef } from "react";
import styles from "./ChaseBorder.module.css";
import { useElementSize } from "./useElementSize";

/** Seconds into the run each streak starts; half of the 9s lap apart, so they chase each other round */
const RUNNER_DELAYS = [0, 4.5];

/**
 * The card's border glowing, with two streaks of light chasing each other
 * running round it. Fills its positioned container and glows in the rarity
 * colour.
 */
export const ChaseBorder = (): JSX.Element => {
	const ref = useRef<SVGSVGElement | null>(null);
	const size = useElementSize(ref);
	const measured = size.width > 0 && size.height > 0;

	return (
		<svg ref={ref} className={styles.root} aria-hidden="true">
			{measured && (
				<>
					<rect
						className={styles.border}
						x={0.5}
						y={0.5}
						width={size.width - 1}
						height={size.height - 1}
						rx={4}
					/>
					{RUNNER_DELAYS.map(
						(delay: number): JSX.Element => (
							<rect
								key={delay}
								className={styles.runner}
								data-testid="border-runner"
								x={0.5}
								y={0.5}
								width={size.width - 1}
								height={size.height - 1}
								rx={4}
								pathLength={1000}
								style={{ animationDelay: `-${delay}s` }}
							/>
						),
					)}
				</>
			)}
		</svg>
	);
};
