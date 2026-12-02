import type { AbstractItem } from "@tme/library/src/item/AbstractItem";
import type { BackgroundBlur } from "@tme/shared/src/types/itemAppearance";
import { animate } from "animejs";
import { motion } from "framer-motion";
import {
	type CSSProperties,
	type JSX,
	useEffect,
	useMemo,
	useRef,
} from "react";
import { joinClasses } from "../../utils/joinClasses";
import { colorClassName, colorStyle } from "./appearance/colors";
import {
	type ResolvedEdge,
	resolveAppearance,
} from "./appearance/resolveAppearance";
import { BackgroundEdge } from "./background/BackgroundEdge";
import { GlitchBackground } from "./background/GlitchBackground";
import { ShatteredBackground } from "./background/ShatteredBackground";
import { WobbleBackground } from "./background/WobbleBackground";
import { ItemBreakout } from "./breakout/ItemBreakout";
import { useImageExists } from "./breakout/useImageExists";
import { CardCorners } from "./corners/CardCorners";
import { CardFooter } from "./footer/CardFooter";
import { ChaseBorder } from "./frame/ChaseBorder";
import { FrameCracks } from "./frame/FrameCracks";
import { Header } from "./header/Header";
import styles from "./ItemDisplay.module.css";
import { Embers } from "./particles/Embers";
import { Smoke } from "./particles/Smoke";
import { Sprites } from "./particles/sprites/Sprites";
import { Section } from "./section/Section";
import { SectionTier } from "./section/tier";
import { Sparkles } from "./sparkles/Sparkles";
import depth from "./tilt/depth.module.css";
import { useCardTilt } from "./tilt/useCardTilt";

interface BlurStep {
	blur: number;
	/** Distance from the card top (px) where this layer starts fading in */
	fadeStart: number;
	/** Distance from the card top (px) where this layer is fully opaque */
	fadeEnd: number;
}

/**
 * Layers of background art for each blur setting. The first step has no fade,
 * so it is the base layer. PARTIAL is lightest behind the header and strongest
 * behind the modifiers; LIGHT and FULL blur the whole card evenly.
 */
const BACKGROUND_BLUR_STEPS: Record<
	"PARTIAL" | "LIGHT" | "FULL" | "NONE",
	BlurStep[]
> = {
	PARTIAL: [
		{ blur: 1, fadeStart: -1, fadeEnd: 0 },
		{ blur: 2, fadeStart: 80, fadeEnd: 220 },
		{ blur: 4, fadeStart: 160, fadeEnd: 340 },
		{ blur: 8, fadeStart: 260, fadeEnd: 480 },
		{ blur: 16, fadeStart: 380, fadeEnd: 680 },
	],
	LIGHT: [{ blur: 4, fadeStart: -1, fadeEnd: 0 }],
	FULL: [{ blur: 16, fadeStart: -1, fadeEnd: 0 }],
	NONE: [{ blur: 0, fadeStart: -1, fadeEnd: 0 }],
};

const blurLayers = (steps: BlurStep[], image: string): JSX.Element[] => {
	return steps.map((step) => (
		<div
			key={step.blur}
			className={styles.backgroundLayer}
			style={
				{
					backgroundImage: `url(${image})`,
					"--blur": `${step.blur}px`,
					"--fade-start": `${step.fadeStart}px`,
					"--fade-end": `${step.fadeEnd}px`,
				} as CSSProperties
			}
		/>
	));
};

/** The background art in the given treatment; `seed` keeps seeded patterns stable per item */
const backgroundArt = (
	blur: BackgroundBlur,
	image: string,
	seed: string,
): JSX.Element | JSX.Element[] => {
	switch (blur) {
		case "SHATTERED":
			return <ShatteredBackground image={image} seed={seed} />;
		case "PARALLAX":
			// Reads --tilt-x/--tilt-y, which the pointer tracking writes on the tilt surface
			return (
				<div className={styles.parallax}>
					{blurLayers(BACKGROUND_BLUR_STEPS.PARTIAL, image)}
				</div>
			);
		case "GLITCH":
			return <GlitchBackground image={image} seed={seed} />;
		case "WOBBLE":
			// The blur layers overhang by 32px, so the warp never pulls in an empty edge
			return (
				<WobbleBackground>
					{blurLayers(BACKGROUND_BLUR_STEPS.PARTIAL, image)}
				</WobbleBackground>
			);
		default:
			return blurLayers(BACKGROUND_BLUR_STEPS[blur], image);
	}
};

/** The edge, or null while an AUTO guess has not loaded (or never will) */
const useShownEdge = (edge: ResolvedEdge | null): ResolvedEdge | null => {
	const exists = useImageExists(edge?.guess ? edge.image : null);
	if (edge === null || (edge.guess && !exists)) {
		return null;
	}
	return edge;
};

/** Matches the card body (name and modifiers), without the art above it */
export const ITEM_CARD_SELECTOR = "[data-item-card]";

export interface ItemDisplayProps {
	item: AbstractItem;
	hideFrame?: boolean;
	/** Rings the card in its rarity colour, e.g. while the tooltip is pinned */
	selected?: boolean;
}

export const ItemDisplay = (props: ItemDisplayProps) => {
	const appearance = useMemo(() => resolveAppearance(props.item), [props.item]);
	// The accent marks the rarity; the metal (iron, bronze, silver, gold) is the structure
	const rarityColor = appearance.colors.accent;
	const rarityStyle = colorStyle(appearance.colors);
	// Cycling colours need their cycle run on every element that wears them
	const colorClass = colorClassName(appearance.colors);
	const sparkles = appearance.effects.sparkles;
	const reveal = appearance.effects.reveal;
	const cardRef = useRef<HTMLDivElement | null>(null);
	const tiltRef = useRef<HTMLDivElement | null>(null);
	const glintRef = useRef<HTMLDivElement | null>(null);

	// Tilting cards tip toward the cursor; gleaming cards catch a light sweep
	const tilt = appearance.effects.tilt;
	const tilts = tilt !== "NONE";
	const sweeps = appearance.effects.gleam === "SWEEP";
	// A parallax background and a holo foil follow the pointer too, even on a card that does not tilt
	const parallax = appearance.background.blur === "PARALLAX";
	const holo = appearance.effects.gleam === "HOLO";
	useCardTilt(tilts || parallax || holo, sweeps, tiltRef, glintRef);
	const smoke = appearance.effects.smoke;
	const embers = appearance.effects.embers;
	// ORBIT sprites circle the header art; every other motion moves over the card
	const sprites = appearance.effects.sprites;
	const orbiting = sprites?.motion === "ORBIT";
	const cardSprites = orbiting ? null : sprites;

	// Header art only shows once its image has loaded (AUTO cut-outs often do not exist)
	const headerImage = appearance.header.image;
	const hasHeaderImage = useImageExists(headerImage);

	// AUTO edges are guesses next to the background art; only show them once they load
	const top = useShownEdge(appearance.background.top);
	const bottom = useShownEdge(appearance.background.bottom);

	// CIRCLE reveal: the card opens in a widening clip-path circle
	useEffect(() => {
		const card = cardRef.current;
		if (reveal !== "CIRCLE" || !card) {
			return;
		}
		const anim = animate(card, {
			clipPath: ["circle(0% at 50% 50%)", "circle(150% at 50% 50%)"],
			scale: [0.94, 1],
			duration: 1100,
			ease: "outQuart",
			// A leftover clip-path would flatten the card's depth layers
			onComplete: (): void => {
				card.style.removeProperty("clip-path");
			},
		});
		return () => {
			anim.pause();
		};
	}, [reveal]);

	const background = useMemo(() => {
		const bg = appearance.background.image;
		if (!bg && top === null && bottom === null) {
			return null;
		}
		const blur = appearance.background.blur;

		// The edges sit in front of the art but under the filter, so they take
		// the same dimming, with or without art behind them; as siblings of the
		// art they stay put while it moves
		return (
			<div className={styles.background} data-blur={bg ? blur : undefined}>
				{bg && backgroundArt(blur, bg, props.item.name)}
				{top !== null && (
					<BackgroundEdge side="TOP" image={top.image} blur={top.blur} />
				)}
				{bottom !== null && (
					<BackgroundEdge
						side="BOTTOM"
						image={bottom.image}
						blur={bottom.blur}
					/>
				)}
				<div className={styles.backgroundFilter} />
			</div>
		);
	}, [appearance.background, top, bottom, props.item.name]);

	const card = (
		<motion.div
			key={props.item.name}
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			transition={{ duration: 0.2, ease: "easeOut" }}
			className={joinClasses([
				hasHeaderImage ? styles.withArt : undefined,
				colorClass,
			])}
			style={rarityStyle}
		>
			<div
				ref={tiltRef}
				className={tilts ? `${styles.tilt} ${depth.preserve}` : undefined}
				data-tilt={tilts ? tilt : undefined}
			>
				{hasHeaderImage && headerImage !== null && (
					<div className={`${styles.breakoutLayer} ${depth.preserve}`}>
						<ItemBreakout
							src={headerImage}
							alt={props.item.name}
							rarityColor={rarityColor}
							cloudVariant={appearance.header.deco}
							haze={appearance.header.haze}
							runes={appearance.header.runes}
							orbit={orbiting ? sprites : null}
						/>
					</div>
				)}
				<div className={`${styles.cardWrap} ${depth.preserve}`}>
					{!props.hideFrame && (
						<div
							className={`${styles.titleGlow} ${depth.deep}`}
							aria-hidden="true"
						/>
					)}
					<div
						ref={cardRef}
						className={`${styles.card} ${depth.preserve}`}
						data-item-card=""
						data-rarity={props.item.rarity}
						data-selected={props.selected ? "" : undefined}
					>
						<div
							className={`${styles.backdrop} ${depth.back}`}
							aria-hidden="true"
						>
							{background}
							<div className={styles.texture} />
							{holo && (
								<div
									className={styles.holo}
									data-gleam="HOLO"
									aria-hidden="true"
								/>
							)}
							{smoke !== null && (
								<Smoke style={smoke.style} amount={smoke.amount} />
							)}
						</div>
						{sparkles !== null && (
							<Sparkles style={sparkles.style} amount={sparkles.amount} />
						)}
						{embers !== null && (
							<Embers style={embers.style} amount={embers.amount} />
						)}
						{cardSprites !== null && (
							<Sprites
								motion={cardSprites.motion}
								images={cardSprites.images}
								size={cardSprites.size}
								amount={cardSprites.amount}
								flap={cardSprites.flap}
							/>
						)}
						<div className={`${styles.edge} ${depth.front}`} aria-hidden="true">
							{appearance.effects.border === "CHASE" && <ChaseBorder />}
							{appearance.effects.cracks !== null && (
								<FrameCracks
									style={appearance.effects.cracks}
									seed={props.item.name}
								/>
							)}
							{appearance.corners !== null && (
								<CardCorners
									variant={appearance.corners.variant}
									detail={appearance.corners.detail}
								/>
							)}
						</div>
						<div
							className={`${styles.selection} ${depth.front}`}
							aria-hidden="true"
						/>
						<Header
							name={props.item.name}
							rarity={props.item.rarity}
							baseTitle={props.item.getEquipmentLabel()}
							currency={props.item.currency}
							description={props.item.description}
							lore={props.item.lore}
							colors={appearance.colors}
							pips={appearance.header.pips}
						/>
						<Section tier={SectionTier.Mortal} modifiers={props.item.primary} />
						<Section
							tier={SectionTier.Spirit}
							modifiers={props.item.secondary}
						/>
						<Section
							tier={SectionTier.Immortal}
							modifiers={props.item.tertiary}
						/>
						<CardFooter rarityColor={rarityColor} />
						{sweeps && (
							<div
								className={`${styles.sweep} ${depth.front}`}
								data-gleam="SWEEP"
								aria-hidden="true"
							>
								<div ref={glintRef} className={styles.glint} />
							</div>
						)}
					</div>
				</div>
			</div>
		</motion.div>
	);

	if (props.hideFrame) {
		return card;
	}

	return (
		<div
			className={joinClasses([styles.frame, colorClass])}
			style={rarityStyle}
		>
			<div className={styles.aura} aria-hidden="true" />
			{card}
		</div>
	);
};
