import type { AbstractItem } from "@tme/library/src/item/AbstractItem";
import { equipmentDetails } from "@tme/library/src/item/equipment/equipment.details";
import type {
	AppearanceImage,
	BackgroundBlur,
	BackgroundEdge,
	BorderStyle,
	CornerStyle,
	CrackStyle,
	EdgeBlur,
	EmberStyle,
	GleamStyle,
	HazeStyle,
	HeaderDeco,
	Intensity,
	ItemAppearance,
	PipLayout,
	RevealStyle,
	RuneStyle,
	SmokeStyle,
	SparkleStyle,
	SpriteFlap,
	SpriteMotion,
	SpriteSize,
} from "@tme/shared/src/types/itemAppearance";
import { type EdgeFile, getEdgeUrl } from "../background/edgeUrl";
import { autoHaze, autoRunes } from "../breakout/autoBreakout";
import { getCutoutUrl } from "../breakout/cutoutUrl";
import { autoCloud } from "../clouds/autoCloud";
import { CloudVariant } from "../clouds/CloudDecoration";
import { CornerVariant, DEFAULT_CORNER_VARIANT } from "../corners/CardCorners";
import { CornerDetail, RARITY_CORNER_DETAIL } from "../corners/cornerDetail";
import { autoBorder, autoCracks } from "../frame/autoFrame";
import { DEFAULT_ARTIFACT_PIPS } from "../header/pipLayout";
import { getFrameUrl } from "../icon/frameUrl";
import { type Metal, metalFromColor } from "../metal/metal";
import {
	emberAmount,
	fullSmokeAmount,
	SMOKE_AMOUNT,
	spriteAmount,
} from "../particles/particleAmount";
import { isFullSmoke } from "../particles/smokeSystem";
import { alwaysSparkles, autoSparkleStyle } from "../sparkles/autoSparkles";
import { sparkleAmount } from "../sparkles/sparkleDensity";
import { autoGleam, autoTilt } from "../tilt/tilt";
import { cycleAccent, cycleMetal } from "./colorCycle";
import { type CardColors, rarityColors } from "./colors";

export interface ResolvedEdge {
	image: string;
	blur: EdgeBlur;
	/**
	 * True when the image is only a guess (AUTO looks next to the background
	 * art), so check it loads before showing it.
	 */
	guess: boolean;
}

export interface ResolvedFrame {
	image: string;
	/**
	 * True when the image is only a guess (AUTO looks next to the background
	 * art), so check it loads before showing it.
	 */
	guess: boolean;
}

type ItemColors = NonNullable<ItemAppearance["colors"]>;

/** An item's appearance with every AUTO and missing field turned into a concrete value */
export interface ResolvedAppearance {
	colors: CardColors;
	background: {
		/** Background art URL, or null for the plain rarity frame */
		image: string | null;
		blur: BackgroundBlur;
		/** Image along the top edge, or null for none */
		top: ResolvedEdge | null;
		/** Image along the bottom edge, or null for none */
		bottom: ResolvedEdge | null;
	};
	header: {
		/**
		 * Header art URL, or null for none. The file may not exist (an AUTO
		 * cut-out is only a guess), so check it loads before showing it.
		 */
		image: string | null;
		/** Cloud design on the golden line, or null for a bare line */
		deco: CloudVariant | null;
		/** Haze rippling through the header art, or null for none */
		haze: HazeStyle | null;
		/** Ring turning behind the header art, or null for none */
		runes: RuneStyle | null;
		/** Arrangement of the rarity diamonds under the name; only artifacts use it */
		pips: PipLayout;
	};
	icon: {
		/** Square frame laid over the item icon, or null for none */
		frame: ResolvedFrame | null;
	};
	/** Corner ornaments, or null for bare corners */
	corners: {
		variant: CornerVariant;
		detail: CornerDetail;
	} | null;
	effects: {
		tilt: Intensity | "NONE";
		/** Sparkles twinkling over the card, or null for none */
		sparkles: {
			style: SparkleStyle;
			amount: number;
		} | null;
		/** Light that plays across the card on hover, or null for none */
		gleam: Exclude<GleamStyle, "NONE"> | null;
		/** Smoke curling up from the bottom edge or drifting over the whole card, or null for none */
		smoke: {
			style: SmokeStyle;
			amount: number;
		} | null;
		/** Embers rising from the bottom edge, or null for none. Sprites take their place: a card never shows both */
		embers: {
			style: EmberStyle;
			amount: number;
		} | null;
		/** Painted sprites moving over the card (or round the header art, for ORBIT), or null for none */
		sprites: {
			motion: SpriteMotion;
			images: string[];
			size: SpriteSize;
			amount: number;
			/** How they squash as they move, or null to keep them flat */
			flap: SpriteFlap | null;
		} | null;
		/** Reveal animation, or null for none */
		reveal: Exclude<RevealStyle, "NONE"> | null;
		/** Glow round the border, or null for a plain border */
		border: BorderStyle | null;
		/** Cracks in the frame, or null for an unbroken frame */
		cracks: CrackStyle | null;
	};
}

const resolveAccent = (
	accent: ItemColors["accent"],
	fallback: string,
): string => {
	if (accent === undefined || accent === "AUTO") {
		return fallback;
	}
	if (Array.isArray(accent)) {
		return cycleAccent(accent);
	}
	return accent;
};

const resolveMetal = (metal: ItemColors["metal"], fallback: Metal): Metal => {
	if (metal === undefined || metal === "AUTO") {
		return fallback;
	}
	if (Array.isArray(metal)) {
		return metalFromColor(cycleMetal(metal));
	}
	return metalFromColor(metal);
};

const resolveColors = (item: AbstractItem): CardColors => {
	const colors = rarityColors(item.rarity);
	const accent = item.appearance.colors?.accent;
	const metal = item.appearance.colors?.metal;
	return {
		accent: resolveAccent(accent, colors.accent),
		metal: resolveMetal(metal, colors.metal),
		cycles: Array.isArray(accent) || Array.isArray(metal),
	};
};

const DECO_CLOUD: Record<HeaderDeco, CloudVariant | null> = {
	PUFFY: CloudVariant.Puffy,
	RUYI: CloudVariant.Ruyi,
	BAND: CloudVariant.Band,
	WIND: CloudVariant.Wind,
	DIAMONDS: CloudVariant.Diamonds,
	STARS: CloudVariant.Stars,
	STORM: CloudVariant.Storm,
	TALISMANS: CloudVariant.Talismans,
	CAULDRONS: CloudVariant.Cauldrons,
	NONE: null,
};

const resolveDeco = (item: AbstractItem): CloudVariant | null => {
	const deco = item.appearance.header?.deco;
	if (deco === undefined || deco === "AUTO") {
		return autoCloud(item.rarity);
	}
	return DECO_CLOUD[deco];
};

type ResolvedCorners = ResolvedAppearance["corners"];

const fret = (detail: CornerDetail): ResolvedCorners => {
	return { variant: CornerVariant.Fret, detail };
};

const STYLE_CORNERS: Record<CornerStyle, ResolvedCorners> = {
	BRACKET: fret(CornerDetail.Bracket),
	STUD: fret(CornerDetail.Stud),
	FULL: fret(CornerDetail.Full),
	ORNATE: fret(CornerDetail.Ornate),
	SOCKETED: fret(CornerDetail.Socketed),
	// The diamond corners have no detail levels
	DIAMOND: { variant: CornerVariant.Diamond, detail: CornerDetail.Full },
	NONE: null,
};

const resolveCorners = (item: AbstractItem): ResolvedCorners => {
	const corners = item.appearance.corners;
	if (corners === undefined || corners === "AUTO") {
		return {
			variant: DEFAULT_CORNER_VARIANT,
			detail: RARITY_CORNER_DETAIL[item.rarity],
		};
	}
	return STYLE_CORNERS[corners];
};

const resolveBlur = (
	blur: "AUTO" | BackgroundBlur | undefined,
): BackgroundBlur => {
	if (blur === undefined || blur === "AUTO") {
		return "PARTIAL";
	}
	return blur;
};

const resolveImage = (image: AppearanceImage | undefined): string | null => {
	if (image === undefined || image === "NONE") {
		return null;
	}
	return image;
};

const resolveEdge = (
	edge: BackgroundEdge | undefined,
	file: EdgeFile,
	background: string | null,
): ResolvedEdge | null => {
	const image = edge?.image;
	const blur =
		edge?.blur === undefined || edge.blur === "AUTO" ? "LIGHT" : edge.blur;
	if (image === undefined || image === "AUTO") {
		// AUTO looks for a matching edge next to the background art
		if (background === null) {
			return null;
		}
		return { image: getEdgeUrl(background, file), blur, guess: true };
	}
	const resolved = resolveImage(image);
	if (resolved === null) {
		return null;
	}
	return { image: resolved, blur, guess: false };
};

const resolveFrame = (
	frame: "AUTO" | AppearanceImage | undefined,
	background: string | null,
): ResolvedFrame | null => {
	if (frame === undefined || frame === "AUTO") {
		// AUTO looks for a matching frame next to the background art
		if (background === null) {
			return null;
		}
		return { image: getFrameUrl(background), guess: true };
	}
	const resolved = resolveImage(frame);
	if (resolved === null) {
		return null;
	}
	return { image: resolved, guess: false };
};

const resolveHeaderImage = (item: AbstractItem): string | null => {
	const image = item.appearance.header?.image;
	if (image === undefined || image === "AUTO") {
		return getCutoutUrl(equipmentDetails[item.base].icon);
	}
	return resolveImage(image);
};

const resolveSparkleAmount = (item: AbstractItem): number | null => {
	const sparkles = item.appearance.effects?.sparkles;
	const modifierCount = item.getModifiers().length;
	if (sparkles === undefined || sparkles === "AUTO") {
		if (!alwaysSparkles(item.rarity) && !item.isPerfectRoll()) {
			return null;
		}
		return sparkleAmount("MEDIUM", modifierCount);
	}
	if (sparkles === "NONE") {
		return null;
	}
	return sparkleAmount(sparkles, modifierCount);
};

const resolveSparkles = (
	item: AbstractItem,
): ResolvedAppearance["effects"]["sparkles"] => {
	const amount = resolveSparkleAmount(item);
	if (amount === null) {
		return null;
	}
	const style = item.appearance.effects?.sparkleStyle;
	return {
		style:
			style === undefined || style === "AUTO"
				? autoSparkleStyle(item.rarity)
				: style,
		amount,
	};
};

const resolveGleam = (
	item: AbstractItem,
): ResolvedAppearance["effects"]["gleam"] => {
	const gleam = item.appearance.effects?.gleam;
	const style =
		gleam === undefined || gleam === "AUTO" ? autoGleam(item.rarity) : gleam;
	if (style === "NONE") {
		return null;
	}
	return style;
};

const resolveSmoke = (
	item: AbstractItem,
): ResolvedAppearance["effects"]["smoke"] => {
	const smoke = item.appearance.effects?.smoke;
	// AUTO has nothing to go on yet; it will read the modifiers' elements later
	if (smoke === undefined || smoke === "AUTO" || smoke === "NONE") {
		return null;
	}
	return {
		style: smoke,
		amount: isFullSmoke(smoke)
			? fullSmokeAmount(item.getModifiers().length)
			: SMOKE_AMOUNT,
	};
};

const resolveEmbers = (
	item: AbstractItem,
): ResolvedAppearance["effects"]["embers"] => {
	const embers = item.appearance.effects?.embers;
	// AUTO has nothing to go on yet; it will read the modifiers' elements later
	if (embers === undefined || embers === "AUTO" || embers === "NONE") {
		return null;
	}
	return {
		style: embers,
		amount: emberAmount(item.getModifiers().length),
	};
};

const resolveSprites = (
	item: AbstractItem,
): ResolvedAppearance["effects"]["sprites"] => {
	const sprites = item.appearance.effects?.sprites;
	// AUTO shows no sprites for now
	if (sprites === undefined || sprites === "AUTO" || sprites === "NONE") {
		return null;
	}
	return {
		motion: sprites.motion,
		images: [...sprites.images],
		size: sprites.size ?? "SMALL",
		amount: spriteAmount(
			sprites.motion,
			sprites.amount ?? "MEDIUM",
			item.getModifiers().length,
		),
		flap:
			sprites.flap === undefined || sprites.flap === "NONE"
				? null
				: sprites.flap,
	};
};

const resolveReveal = (
	reveal: "AUTO" | RevealStyle | undefined,
	sparkles: ResolvedAppearance["effects"]["sparkles"],
): ResolvedAppearance["effects"]["reveal"] => {
	if (reveal === undefined || reveal === "AUTO") {
		return sparkles !== null ? "CIRCLE" : null;
	}
	if (reveal === "NONE") {
		return null;
	}
	return reveal;
};

/**
 * A style the appearance asks for: the rarity's choice on AUTO (or when left
 * out), nothing on NONE, otherwise the style itself
 */
const resolveStyle = <Style extends string>(
	value: "AUTO" | "NONE" | Style | undefined,
	auto: Style | null,
): Style | null => {
	if (value === undefined || value === "AUTO") {
		return auto;
	}
	if (value === "NONE") {
		return null;
	}
	return value;
};

const resolvePips = (pips: "AUTO" | PipLayout | undefined): PipLayout => {
	if (pips === undefined || pips === "AUTO") {
		return DEFAULT_ARTIFACT_PIPS;
	}
	return pips;
};

export const resolveAppearance = (item: AbstractItem): ResolvedAppearance => {
	const appearance = item.appearance;

	const tilt = appearance.effects?.tilt;
	const sparkles = resolveSparkles(item);
	const sprites = resolveSprites(item);
	const reveal = appearance.effects?.reveal;
	const backgroundImage = resolveImage(appearance.background?.image);

	return {
		colors: resolveColors(item),
		background: {
			image: backgroundImage,
			blur: resolveBlur(appearance.background?.blur),
			top: resolveEdge(appearance.background?.top, "top", backgroundImage),
			bottom: resolveEdge(
				appearance.background?.bottom,
				"bottom",
				backgroundImage,
			),
		},
		header: {
			image: resolveHeaderImage(item),
			deco: resolveDeco(item),
			haze: resolveStyle(appearance.header?.haze, autoHaze(item.rarity)),
			runes: resolveStyle(appearance.header?.runes, autoRunes(item.rarity)),
			pips: resolvePips(appearance.header?.pips),
		},
		icon: {
			frame: resolveFrame(appearance.icon?.frame, backgroundImage),
		},
		corners: resolveCorners(item),
		effects: {
			tilt:
				tilt === undefined || tilt === "AUTO" ? autoTilt(item.rarity) : tilt,
			sparkles,
			gleam: resolveGleam(item),
			smoke: resolveSmoke(item),
			// One moving particle layer at a time: sprites take the embers' place
			embers: sprites === null ? resolveEmbers(item) : null,
			sprites,
			reveal: resolveReveal(reveal, sparkles),
			border: resolveStyle(appearance.effects?.border, autoBorder(item.rarity)),
			cracks: resolveStyle(appearance.effects?.cracks, autoCracks(item.rarity)),
		},
	};
};
