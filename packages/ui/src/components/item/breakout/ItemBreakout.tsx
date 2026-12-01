import type {
	HazeStyle,
	RuneStyle,
} from "@tme/shared/src/types/itemAppearance";
import { type CSSProperties, type JSX, useId } from "react";
import {
	CloudDecoration,
	type CloudVariant,
	DEFAULT_CLOUD_VARIANT,
} from "../clouds/CloudDecoration";
import {
	OrbitSprites,
	type OrbitSpritesProps,
} from "../particles/sprites/OrbitSprites";
import depth from "../tilt/depth.module.css";
import { HeatHaze } from "./HeatHaze";
import styles from "./ItemBreakout.module.css";
import { RuneRing } from "./RuneRing";

export interface ItemBreakoutProps {
	/** URL of the item's transparent cut-out, cut off along its bottom edge */
	src: string;
	alt: string;
	/** Rarity colour for the glow behind the item */
	rarityColor: string;
	/** Cloud design on the golden line; null leaves the line bare */
	cloudVariant?: CloudVariant | null;
	/** Haze rippling through the item; none when null or left out */
	haze?: HazeStyle | null;
	/** Ring turning behind the item; none when null or left out */
	runes?: RuneStyle | null;
	/** Sprites circling the item, passing behind and in front of it; none when null or left out */
	orbit?: OrbitSpritesProps | null;
}

/**
 * Item art that breaks out above the top of the card. The cut-out's bottom
 * edge rests on a golden line, with a mirrored cloud decoration on both ends.
 * Only shown for items that have header art.
 */
export const ItemBreakout = (props: ItemBreakoutProps): JSX.Element => {
	const variant =
		props.cloudVariant === undefined
			? DEFAULT_CLOUD_VARIANT
			: props.cloudVariant;
	// Filter ids must be valid in url(#…)
	const hazeId = `haze-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
	const hazy = props.haze === "HEAT";
	const itemStyle = hazy
		? ({ "--haze": `url(#${hazeId})` } as CSSProperties)
		: undefined;

	return (
		<div
			className={`${styles.root} ${depth.front}`}
			style={{ "--rarity-color": props.rarityColor } as CSSProperties}
		>
			<div className={styles.halo} />
			{props.runes !== undefined && props.runes !== null && (
				<RuneRing runes={props.runes} />
			)}
			{hazy && <HeatHaze id={hazeId} />}
			<img
				className={hazy ? `${styles.item} ${styles.hazy}` : styles.item}
				style={itemStyle}
				src={props.src}
				alt={props.alt}
			/>
			{props.orbit !== undefined && props.orbit !== null && (
				<div className={styles.orbit}>
					<OrbitSprites
						images={props.orbit.images}
						size={props.orbit.size}
						amount={props.orbit.amount}
						flap={props.orbit.flap}
					/>
				</div>
			)}
			<div className={styles.baseline} aria-hidden="true">
				<div className={styles.baselineLine} />
				<div className={styles.baselineFaint} />
			</div>
			{variant !== null && (
				<div className={styles.clouds}>
					<CloudDecoration variant={variant} />
				</div>
			)}
		</div>
	);
};
