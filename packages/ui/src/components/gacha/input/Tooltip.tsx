import { motion } from "framer-motion";
import type { JSX } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import type { ItemEffects } from "../effects/buildItemEffects";
import { ItemEffectList } from "../effects/ItemEffectList";
import {
	anchorOrigin,
	chooseTooltipPlacement,
	computeTooltipPlacements,
	type OrbitPosition,
	type ResolvedTooltipPlacement,
} from "./orbitGeometry";
import styles from "./Tooltip.module.css";

interface TooltipProps {
	name: string;
	description: string;
	quantity: number;
	effects: ItemEffects;
	/**
	 * Center of the hovered item in orbit space
	 */
	position: OrbitPosition;
	scaleFactor?: number;
}

/**
 * Hover card for an envelope or wish in the selection orbit: its name,
 * how many are left, its flavor and what it does to the pull. It grows away
 * from the orbit, or above or below the item when that would leave the window.
 */
export const Tooltip = (props: TooltipProps): JSX.Element => {
	const originRef = useRef<HTMLDivElement>(null);
	const cardRef = useRef<HTMLDivElement>(null);
	const scaleFactor = props.scaleFactor ?? 1;
	const placements = computeTooltipPlacements(props.position);
	const [resolved, setResolved] = useState<ResolvedTooltipPlacement>({
		placement: placements[0],
		shiftX: 0,
	});

	// Measured before paint, so the card never flashes off screen
	useLayoutEffect(() => {
		const origin = originRef.current;
		const card = cardRef.current;
		if (origin === null || card === null || card.offsetWidth === 0) {
			return;
		}
		const originRect = origin.getBoundingClientRect();
		const cardRect = card.getBoundingClientRect();
		// The orbit itself may be scaled by its ancestors (wish slots are)
		const pageScale = cardRect.width / card.offsetWidth;
		setResolved(
			chooseTooltipPlacement(computeTooltipPlacements(props.position), {
				originX: originRect.left,
				originY: originRect.top,
				scale: pageScale / scaleFactor,
				width: cardRect.width,
				height: cardRect.height,
				viewportWidth: window.innerWidth,
				viewportHeight: window.innerHeight,
			}),
		);
	}, [props.position.x, props.position.y, scaleFactor]);

	const placement = resolved.placement;
	const originX = anchorOrigin(placement.dx) * 100;
	const originY = anchorOrigin(placement.dy) * 100;

	return (
		<div ref={originRef} className={styles.origin}>
			<motion.div
				className={styles.anchor}
				style={{ x: placement.x + resolved.shiftX, y: placement.y }}
				initial={{ opacity: 0 }}
				animate={{ opacity: 1 }}
				exit={{ opacity: 0 }}
				transition={{ duration: 0.15 }}
			>
				<div
					ref={cardRef}
					className={styles.card}
					style={{
						transformOrigin: `${originX}% ${originY}%`,
						transform: `translate(${-originX}%, ${-originY}%) scale(${scaleFactor})`,
					}}
				>
					<div className={styles.header}>
						<span className={styles.name}>{props.name}</span>
						<span className={styles.quantity}>×{props.quantity}</span>
					</div>
					<div className={styles.divider}>
						<div className={styles.dividerLine} />
						<div className={styles.dividerDiamond} />
						<div className={styles.dividerLine} />
					</div>
					<p className={styles.desc}>{props.description}</p>
					<ItemEffectList effects={props.effects} />
				</div>
			</motion.div>
		</div>
	);
};
