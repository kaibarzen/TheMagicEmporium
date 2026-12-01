/**
 * Visual customisation of a magic item card, stored on the item's flags.
 * Every field is optional: a missing field takes its documented default,
 * where "AUTO" derives the value from the item itself (rarity, modifiers, base icon).
 */

/** "NONE" hides the image, anything else is an image URL */
export type AppearanceImage = "NONE" | (string & {});

/** A CSS colour such as "#3fd0c9" */
export type AppearanceColor = string & {};

/**
 * Colours a card colour loops through instead of holding one: it blends
 * slowly from each colour into the next, then from the last back into the
 * first. Keep every colour light enough to read on the card's dark backdrop.
 */
export type ColorCycle = [
	AppearanceColor,
	AppearanceColor,
	...AppearanceColor[],
];

/**
 * Decoration on the golden line under the header art; only visible when the
 * header has an image. Clouds and ornaments (PUFFY to STARS), storm clouds
 * with lightning (STORM), or something more ominous for one-of-a-kind items:
 * hanging talismans (TALISMANS) or bronze cauldrons (CAULDRONS). NONE leaves
 * the line bare.
 */
export type HeaderDeco = (typeof HEADER_DECOS)[number];

/** Every HeaderDeco, for validating pack data */
export const HEADER_DECOS = [
	"PUFFY",
	"RUYI",
	"BAND",
	"WIND",
	"DIAMONDS",
	"STARS",
	"STORM",
	"TALISMANS",
	"CAULDRONS",
	"NONE",
] as const;

/**
 * Ornaments on the card's four corners. BRACKET, STUD, FULL and ORNATE are
 * the fret corners from plainest to most elaborate; DIAMOND is a separate
 * design; NONE leaves the corners bare.
 */
export type CornerStyle = (typeof CORNER_STYLES)[number];

/** Every CornerStyle, for validating pack data */
export const CORNER_STYLES = [
	"BRACKET",
	"STUD",
	"FULL",
	"ORNATE",
	"SOCKETED",
	"DIAMOND",
	"NONE",
] as const;

/** Animation that uncovers the card when it appears; NONE shows it straight away */
export type RevealStyle = (typeof REVEAL_STYLES)[number];

/** Every RevealStyle, for validating pack data */
export const REVEAL_STYLES = ["CIRCLE", "NONE"] as const;

/**
 * Light that plays across the card under the pointer.
 * - SWEEP sends one band of light across the card when the pointer enters
 * - HOLO lays a rainbow foil over the art that shifts as the pointer moves
 * - NONE keeps the card unlit
 */
export type GleamStyle = (typeof GLEAM_STYLES)[number];

/** Every GleamStyle, for validating pack data */
export const GLEAM_STYLES = ["SWEEP", "HOLO", "NONE"] as const;

/**
 * Smoke behind the text. The colour comes in two spreads: the plain style
 * curls up from the bottom edge, the _FULL style drifts over the whole card.
 * - WHITE is a pale, ghostly violet-grey
 * - BLACK is a thick, near-black haze
 */
export type SmokeStyle = (typeof SMOKE_STYLES)[number];

/** Every SmokeStyle, for validating pack data */
export const SMOKE_STYLES = [
	"WHITE",
	"BLACK",
	"WHITE_FULL",
	"BLACK_FULL",
] as const;

/**
 * Colour of the sparkles that twinkle over the card.
 * - MAGIC twinkles white, pink and violet
 * - ACCENT twinkles in the card's accent colour, from nearly white to deep,
 *   so it follows the theme
 */
export type SparkleStyle = (typeof SPARKLE_STYLES)[number];

/** Every SparkleStyle, for validating pack data */
export const SPARKLE_STYLES = ["MAGIC", "ACCENT"] as const;

/**
 * Colour of the embers that rise from the bottom edge, flicker and burn out.
 * - BRIGHT burns white-hot to orange to a dull red, like embers off a campfire
 * - FIRE burns a deeper, angrier red
 * - GOLDEN glitters pale gold to amber
 * - BLACK drifts up as void-black specks in a cold violet glow
 * - WISPS glow in every colour, each one slowly shifting hue
 * - STARS are four-pointed stars in the card's accent colour, so they follow
 *   the theme, turning slowly as they rise
 */
export type EmberStyle = (typeof EMBER_STYLES)[number];

/** Every EmberStyle, for validating pack data */
export const EMBER_STYLES = [
	"BRIGHT",
	"FIRE",
	"GOLDEN",
	"BLACK",
	"WISPS",
	"STARS",
] as const;

/**
 * How painted sprites move over the card.
 * - CRAWL walks along the inside of the card's border in fits and starts,
 *   turning to face where it goes, like spiders or beetles
 * - FALL flutters down from the top, swaying and tumbling, like petals,
 *   leaves or ash
 * - RISE floats up from the bottom, swaying gently, like bubbles or souls
 * - WANDER drifts over the whole card on winding paths, fading in and out,
 *   like fireflies or moths
 * - SWIM glides slowly over the whole card on long, gentle curves, fading
 *   in and out, like fish or whales
 * - DRIP swells on the top border, then falls faster and faster and fades,
 *   like blood, honey, syrup or slime
 * - SPROUT grows out of the border at a random spot, stays a while and
 *   shrinks away, like toadstools, buds, frost crystals or opening eyes
 * - GUST blows across the card from left to right in waves, tumbling, like
 *   sand, ash, cinders or leaves in the wind
 * - BUZZ hovers, darts a short hop and hovers again, like bees or flies
 * - ORBIT circles the header art on a tilted ring, passing behind it and in
 *   front of it, like sigils, wisps or coins; it needs header art, so a card
 *   without any shows none
 */
export type SpriteMotion = (typeof SPRITE_MOTIONS)[number];

/** Every SpriteMotion, for validating pack data */
export const SPRITE_MOTIONS = [
	"CRAWL",
	"FALL",
	"RISE",
	"WANDER",
	"SWIM",
	"DRIP",
	"SPROUT",
	"GUST",
	"BUZZ",
	"ORBIT",
] as const;

/**
 * How a sprite squashes across its width as it moves, faking a turn the flat
 * image can't show.
 * - WINGS beats quickly, as if the sprite's wings flap (butterflies, moths)
 * - COIN turns over slowly, showing its back mirrored (coins, leaves, cards)
 */
export type SpriteFlap = (typeof SPRITE_FLAPS)[number];

/** Every SpriteFlap, for validating pack data */
export const SPRITE_FLAPS = ["WINGS", "COIN"] as const;

/**
 * Size range of painted sprites, from TINY (a crumb) to LARGE (about the
 * size of a modifier's title). Every sprite rolls its own size within the
 * range, mostly toward the small end, so a few large ones stand out among
 * many small ones.
 */
export type SpriteSize = (typeof SPRITE_SIZES)[number];

/** Every SpriteSize, for validating pack data */
export const SPRITE_SIZES = ["TINY", "SMALL", "MEDIUM", "LARGE"] as const;

/**
 * Painted sprites that move over the card, such as spiders crawling along
 * its border or petals falling across it. They sit above the text like the
 * embers, so keep them small or few. ORBIT sprites circle the header art
 * instead.
 */
export interface SpriteParticles {
	motion: SpriteMotion;
	/**
	 * Sprite image URLs; every sprite picks one at random. Each image is one
	 * subject on a transparent background, painted facing up: CRAWL and
	 * WANDER turn it to face where it goes
	 */
	images: [string, ...string[]];
	/** Defaults to SMALL */
	size?: SpriteSize;
	/** How many there are; the amount grows with the card like the sparkles. Defaults to MEDIUM */
	amount?: Intensity;
	/** How the sprites squash as they move, or NONE to keep them flat. Defaults to NONE */
	flap?: "NONE" | SpriteFlap;
}

/**
 * How the card's frame cracks.
 * - GEMS spreads fractures from the corner gems along the edges
 */
export type CrackStyle = (typeof CRACK_STYLES)[number];

/** Every CrackStyle, for validating pack data */
export const CRACK_STYLES = ["GEMS"] as const;

/**
 * How the card's border glows.
 * - CHASE glows, with two streaks of light chasing each other round it
 */
export type BorderStyle = (typeof BORDER_STYLES)[number];

/** Every BorderStyle, for validating pack data */
export const BORDER_STYLES = ["CHASE"] as const;

/**
 * How the air ripples through the header art.
 * - HEAT ripples it like hot air over a forge
 */
export type HazeStyle = (typeof HAZE_STYLES)[number];

/** Every HazeStyle, for validating pack data */
export const HAZE_STYLES = ["HEAT"] as const;

/**
 * The ring that turns behind the header art.
 * - TRIGRAMS is a ring of the eight trigrams (八卦) with a dotted inner ring turning the other way
 * - HANZI is the same ring with each trigram written as its Chinese name (乾, 坤, 震…) instead of its lines
 */
export type RuneStyle = (typeof RUNE_STYLES)[number];

/** Every RuneStyle, for validating pack data */
export const RUNE_STYLES = ["TRIGRAMS", "HANZI"] as const;

/**
 * How an artifact's six rarity diamonds sit on the divider under its name.
 * Other rarities always show their diamonds in a row.
 * - ROW lines them up side by side, like every other rarity
 * - GRADUATED lines them up, swelling from small at the ends to large in the middle
 * - ROSETTE turns them outward in a ring around a bright hub
 * - CLUSTER tiles four into one large diamond, flanked by a smaller one on each side
 */
export type PipLayout = (typeof PIP_LAYOUTS)[number];

/** Every PipLayout, for validating pack data */
export const PIP_LAYOUTS = ["ROW", "GRADUATED", "ROSETTE", "CLUSTER"] as const;

/**
 * How the background art is treated.
 * - LIGHT softens the whole card evenly
 * - PARTIAL stays sharp behind the header and blurs progressively toward the modifiers
 * - FULL blurs the whole card evenly and strongly
 * - SHATTERED shows the art through broken glass
 * - PARALLAX is PARTIAL, drifting against the pointer as if seen through a window
 * - GLITCH splits the colour channels and jolts bands of the art sideways
 * - WOBBLE is PARTIAL, warping and breathing like something alive
 * - NONE keeps the art sharp everywhere
 */
export type BackgroundBlur = (typeof BACKGROUND_BLURS)[number];

/** Every BackgroundBlur, for validating pack data */
export const BACKGROUND_BLURS = [
	"LIGHT",
	"PARTIAL",
	"FULL",
	"SHATTERED",
	"PARALLAX",
	"GLITCH",
	"WOBBLE",
	"NONE",
] as const;

/**
 * How an edge image is softened.
 * - LIGHT takes the edge off it, barely softer than sharp
 * - MEDIUM softens it noticeably, as if slightly out of focus
 * - NONE keeps it sharp
 */
export type EdgeBlur = (typeof EDGE_BLURS)[number];

/** Every EdgeBlur, for validating pack data */
export const EDGE_BLURS = ["LIGHT", "MEDIUM", "NONE"] as const;

/**
 * An image pinned to the top or bottom edge of the card, in front of the
 * background art. It spans the card's width and keeps its own proportions,
 * so a strip looks the same on short and tall cards. It is shown whole,
 * without a fade: only the card clips an image taller than itself. It stays
 * put while the art behind it moves.
 */
export interface BackgroundEdge {
	/**
	 * AUTO looks for a *.top.png or *.bottom.png next to the background image
	 * (`cave.jpg` → `cave.top.png`) and shows it if it exists; without a
	 * background image there is nothing to look for. NONE turns the edge off.
	 * Defaults to AUTO
	 */
	image?: "AUTO" | AppearanceImage;
	/** AUTO softens the image LIGHT. Defaults to AUTO */
	blur?: "AUTO" | EdgeBlur;
}

/** Strength of an effect, from barely there to over the top */
export type Intensity = (typeof INTENSITIES)[number];

/** Every Intensity, for validating pack data */
export const INTENSITIES = ["MILD", "MEDIUM", "STRONG", "EXTREME"] as const;

export interface ItemAppearance {
	colors?: {
		/**
		 * Accent for the rarity label, pips, seal, glows and the legendary
		 * ember. AUTO uses the rarity colour; a ColorCycle loops through its colours.
		 * Defaults to AUTO
		 */
		accent?: "AUTO" | AppearanceColor | ColorCycle;
		/**
		 * Metal of the frame, corners, rules, dividers, footer and clouds; its
		 * lighter and darker shades are mixed from this one colour. AUTO uses
		 * the rarity's metal (iron, bronze, silver, amethyst, gold); a ColorCycle
		 * loops through its colours. Defaults to AUTO
		 */
		metal?: "AUTO" | AppearanceColor | ColorCycle;
	};
	background?: {
		/** Defaults to NONE */
		image?: AppearanceImage;
		/** AUTO uses PARTIAL. Defaults to AUTO */
		blur?: "AUTO" | BackgroundBlur;
		/** Image along the top edge, such as a cave ceiling or hanging roots */
		top?: BackgroundEdge;
		/** Image along the bottom edge, such as rubble, mist or a dark ground */
		bottom?: BackgroundEdge;
	};
	header?: {
		/** AUTO looks for a *.cutout.png next to the base item's icon. Defaults to AUTO */
		image?: "AUTO" | AppearanceImage;
		/** AUTO shows puffy clouds on rare to legendary cards, storm clouds on artifacts and a bare line below. Defaults to AUTO */
		deco?: "AUTO" | HeaderDeco;
		/** AUTO ripples the header art with HEAT on artifacts. Defaults to AUTO */
		haze?: "AUTO" | "NONE" | HazeStyle;
		/** AUTO turns a ring of TRIGRAMS behind the header art on artifacts. Defaults to AUTO */
		runes?: "AUTO" | "NONE" | RuneStyle;
		/** Arrangement of an artifact's rarity diamonds; ignored on other rarities. AUTO uses CLUSTER. Defaults to AUTO */
		pips?: "AUTO" | PipLayout;
	};
	icon?: {
		/**
		 * Square image laid over the item's icon wherever the icon shows on its
		 * own, such as the pull cards: art around the borders with a clear
		 * centre, so the item still shows through. Themes use it to mark a
		 * themed item before it is opened. AUTO looks for a *.frame.png next to
		 * the background image (`cave.jpg` → `cave.frame.png`) and shows it if
		 * it exists; without a background image there is nothing to look for.
		 * NONE turns the frame off. Defaults to AUTO
		 */
		frame?: "AUTO" | AppearanceImage;
	};
	/**
	 * AUTO uses fret corners that grow more elaborate with rarity, up to
	 * SOCKETED on artifacts. Defaults to AUTO
	 */
	corners?: "AUTO" | CornerStyle;
	effects?: {
		/** AUTO tilts very rare cards MEDIUM and legendary cards STRONG. Defaults to AUTO */
		tilt?: "AUTO" | "NONE" | Intensity;
		/**
		 * Sparkle density; the amount scales with the number of modifiers, so
		 * longer cards sparkle as densely as short ones. AUTO sparkles MEDIUM
		 * on artifacts and when every modifier rolled its highest breakpoint.
		 * Defaults to AUTO
		 */
		sparkles?: "AUTO" | "NONE" | Intensity;
		/** AUTO sparkles artifacts in ACCENT and everything else in MAGIC. Defaults to AUTO */
		sparkleStyle?: "AUTO" | SparkleStyle;
		/** AUTO sweeps very rare and legendary cards. Defaults to AUTO */
		gleam?: "AUTO" | GleamStyle;
		/** AUTO shows no smoke for now. Defaults to AUTO */
		smoke?: "AUTO" | "NONE" | SmokeStyle;
		/** AUTO shows no embers for now. Defaults to AUTO */
		embers?: "AUTO" | "NONE" | EmberStyle;
		/** Painted sprites moving over the card. AUTO shows none for now. Defaults to AUTO */
		sprites?: "AUTO" | "NONE" | SpriteParticles;
		/** CIRCLE opens the card in a widening circle. AUTO uses CIRCLE whenever the card sparkles. Defaults to AUTO */
		reveal?: "AUTO" | RevealStyle;
		/** AUTO gives artifacts a CHASE border. Defaults to AUTO */
		border?: "AUTO" | "NONE" | BorderStyle;
		/** Glowing cracks in the frame, as if the metal never cooled. AUTO shows none for now. Defaults to AUTO */
		cracks?: "AUTO" | "NONE" | CrackStyle;
	};
}
