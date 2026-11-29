import { equipmentDetails } from "@tme/library/src/item/equipment/equipment.details";
import type { Equipment } from "@tme/library/src/item/equipment/equipment.types";
import { Rarity } from "@tme/library/src/item/item.types";
import { RARITY_LABEL, rarityRank } from "@tme/library/src/item/rarity";
import type { PipLayout } from "@tme/shared/src/types/itemAppearance";
import { type CSSProperties, type ReactElement, useMemo } from "react";
import { joinClasses } from "../../../utils/joinClasses";
import {
	type CardColors,
	colorClassName,
	colorStyle,
	rarityColors,
} from "../appearance/colors";
import { METAL } from "../metal/metal";
import depth from "../tilt/depth.module.css";
import styles from "./Header.module.css";
import {
	arrangeArtifactPips,
	arrangeRow,
	DEFAULT_ARTIFACT_PIPS,
	type PipArrangement,
} from "./pipLayout";
import { RarityDivider } from "./RarityDivider";

export interface HeaderProps {
	name: string;
	rarity: Rarity;
	base: Equipment;
	currency: number;
	/** Short line about the item, set between the divider and the base and price */
	description?: string | null;
	/** The item's backstory, set on a plate that closes the header */
	lore?: string | null;
	/** Overrides the rarity's accent and metal */
	colors?: CardColors;
	/** Arrangement of an artifact's diamonds; other rarities always show a row. Defaults to CLUSTER */
	pips?: PipLayout;
}

/** How strongly the halo glows behind the header, in percent; null means no halo. */
const RARITY_HALO: Record<Rarity, number | null> = {
	[Rarity.Common]: null,
	[Rarity.Uncommon]: null,
	[Rarity.Rare]: 10,
	[Rarity.VeryRare]: 14,
	[Rarity.Legendary]: 18,
	[Rarity.Artifact]: 22,
};

/** How many diamonds sit in the centre of the divider. Artifacts always have six. */
const RARITY_RANK: Record<Rarity, number> = {
	[Rarity.Common]: 1,
	[Rarity.Uncommon]: 2,
	[Rarity.Rare]: 3,
	[Rarity.VeryRare]: 4,
	[Rarity.Legendary]: 5,
	[Rarity.Artifact]: 6,
};

/** Extra class for the item name: plain ink at the bottom, gilded at the top. */
const RARITY_NAME_CLASS: Record<Rarity, string | null> = {
	[Rarity.Common]: styles.nameInk,
	[Rarity.Uncommon]: null,
	[Rarity.Rare]: null,
	[Rarity.VeryRare]: styles.nameGilded,
	[Rarity.Legendary]: `${styles.nameGilded} ${styles.nameShimmer}`,
	[Rarity.Artifact]: `${styles.nameGilded} ${styles.nameShimmer}`,
};

/** Where the divider's diamonds sit: in a row, unless an artifact asks for another layout */
const arrangePips = (rarity: Rarity, layout: PipLayout): PipArrangement => {
	if (rarity === Rarity.Artifact) {
		return arrangeArtifactPips(layout);
	}
	return arrangeRow(RARITY_RANK[rarity]);
};

const formatCurrency = (gp: number): string =>
	`${gp.toLocaleString("en-US")} gp`;

interface DiamondProps {
	size: number;
	fill: string;
}

const Diamond = (props: DiamondProps): ReactElement => {
	return (
		<svg
			aria-hidden="true"
			width={props.size}
			height={props.size}
			viewBox="0 0 6 6"
		>
			<path d="M3 0 L6 3 L3 6 L0 3 Z" style={{ fill: props.fill }} />
		</svg>
	);
};

export const Header = (props: HeaderProps): ReactElement => {
	const colors = props.colors ?? rarityColors(props.rarity);
	const color = colors.accent;
	const halo = RARITY_HALO[props.rarity];
	const isGoldPrice = rarityRank(props.rarity) >= rarityRank(Rarity.Legendary);

	const strippedName = useMemo((): string => {
		const prefix = RARITY_LABEL[props.rarity];
		return props.name.replace(prefix, "").trim();
	}, [props.name, props.rarity]);

	const nameClass = RARITY_NAME_CLASS[props.rarity];

	const style = {
		...colorStyle(colors),
		"--rarity-shadow": `color-mix(in srgb, ${color} 40%, transparent)`,
		"--rarity-halo":
			halo === null
				? "transparent"
				: `color-mix(in srgb, ${color} ${halo}%, transparent)`,
	} as CSSProperties;

	return (
		<div
			className={joinClasses([
				styles.root,
				depth.front,
				colorClassName(colors),
			])}
			style={style}
		>
			<div className={styles.rarityRow}>
				<span className={`${styles.rule} ${styles.ruleLeft}`} />
				<Diamond size={6} fill={color} />
				<span className={styles.rarity}>{RARITY_LABEL[props.rarity]}</span>
				<Diamond size={6} fill={color} />
				<span className={`${styles.rule} ${styles.ruleRight}`} />
			</div>

			<div className={styles.nameWrap}>
				{halo !== null && <div className={styles.halo} aria-hidden="true" />}
				<div
					className={nameClass ? `${styles.name} ${nameClass}` : styles.name}
				>
					{strippedName}
				</div>
			</div>

			<RarityDivider
				arrangement={arrangePips(
					props.rarity,
					props.pips ?? DEFAULT_ARTIFACT_PIPS,
				)}
				fill={color}
			/>

			{props.description && (
				<p className={styles.description}>{props.description}</p>
			)}

			<div className={styles.meta}>
				<span className={styles.metaText}>
					{equipmentDetails[props.base].title}
				</span>
				<Diamond size={5} fill={METAL.lo} />
				<span className={styles.price}>
					<svg aria-hidden="true" width="11" height="11" viewBox="0 0 12 12">
						<circle
							cx="6"
							cy="6"
							r="5.3"
							fill="#d4a94a"
							stroke="#8a6a2a"
							strokeWidth="1"
						/>
						<circle
							cx="6"
							cy="6"
							r="3.6"
							fill="none"
							stroke="#a7802f"
							strokeWidth="0.7"
						/>
						<rect x="4.6" y="4.6" width="2.8" height="2.8" fill="#0b0c1a" />
					</svg>
					<span
						className={
							isGoldPrice
								? `${styles.metaText} ${styles.metaGold}`
								: styles.metaText
						}
					>
						{formatCurrency(props.currency)}
					</span>
				</span>
			</div>

			{props.lore && <p className={styles.lore}>{props.lore}</p>}
		</div>
	);
};
