import type { CrackStyle } from "@tme/shared/src/types/itemAppearance";
import { type JSX, useMemo, useRef } from "react";
import { type Crack, generateCracks } from "./cracks";
import styles from "./FrameCracks.module.css";
import { useElementSize } from "./useElementSize";

export interface FrameCracksProps {
	style: CrackStyle;
	/** Lays the cracks out; one seed always cracks the same way */
	seed: string;
}

/**
 * Glowing cracks in the card's frame, as if the metal never finished cooling.
 * They pulse in step with the corner gems. Fills its positioned container and
 * glows in the rarity colour.
 */
export const FrameCracks = (props: FrameCracksProps): JSX.Element => {
	const ref = useRef<SVGSVGElement | null>(null);
	const size = useElementSize(ref);

	const cracks = useMemo((): Crack[] => {
		return generateCracks(props.style, props.seed, size.width, size.height);
	}, [props.style, props.seed, size.width, size.height]);

	return (
		<svg ref={ref} className={styles.root} aria-hidden="true">
			{cracks.map(
				(crack: Crack, index: number): JSX.Element => (
					<g key={index} className={styles.crack} data-testid="frame-crack">
						<path className={styles.heat} d={crack.d} />
						<path className={styles.core} d={crack.d} />
					</g>
				),
			)}
		</svg>
	);
};
