import type {
	Intensity,
	SpriteMotion,
} from "@tme/shared/src/types/itemAppearance";

/** Embers rise through the whole card, so they grow with it like the sparkles */
const EMBERS_PER_MODIFIER = 8;

/** Rising smoke only gathers along the bottom edge, so every card gets the same amount */
export const SMOKE_AMOUNT = 22;

/** Full-card smoke fills the whole card, so it grows with it like the embers */
const FULL_SMOKE_PER_MODIFIER = 12;

/** Number of embers for a card with `modifierCount` modifiers; an empty card counts as one modifier */
export const emberAmount = (modifierCount: number): number => {
	return EMBERS_PER_MODIFIER * Math.max(1, modifierCount);
};

/** Number of puffs for full-card smoke on a card with `modifierCount` modifiers; an empty card counts as one modifier */
export const fullSmokeAmount = (modifierCount: number): number => {
	return FULL_SMOKE_PER_MODIFIER * Math.max(1, modifierCount);
};

/**
 * Sprites at MEDIUM. Most motions spread over the whole card, so their amount
 * is per modifier and grows with it like the sparkles; ORBIT circles the
 * header art, which is the same size on every card, so its amount is fixed.
 */
const SPRITES_AT_MEDIUM: Record<
	SpriteMotion,
	{ amount: number; perModifier: boolean }
> = {
	CRAWL: { amount: 2, perModifier: true },
	FALL: { amount: 3, perModifier: true },
	RISE: { amount: 3, perModifier: true },
	WANDER: { amount: 2, perModifier: true },
	SWIM: { amount: 2, perModifier: true },
	DRIP: { amount: 2, perModifier: true },
	SPROUT: { amount: 2, perModifier: true },
	GUST: { amount: 4, perModifier: true },
	BUZZ: { amount: 2, perModifier: true },
	ORBIT: { amount: 6, perModifier: false },
};

/** How many times the MEDIUM amount of sprites each intensity shows */
const SPRITE_INTENSITY: Record<Intensity, number> = {
	MILD: 0.5,
	MEDIUM: 1,
	STRONG: 1.75,
	EXTREME: 3,
};

/**
 * Number of sprites for a card with `modifierCount` modifiers, at least one.
 * An empty card counts as one modifier; ORBIT ignores the count.
 */
export const spriteAmount = (
	motion: SpriteMotion,
	intensity: Intensity,
	modifierCount: number,
): number => {
	const medium = SPRITES_AT_MEDIUM[motion];
	const cards = medium.perModifier ? Math.max(1, modifierCount) : 1;
	const amount = medium.amount * SPRITE_INTENSITY[intensity] * cards;
	return Math.max(1, Math.round(amount));
};
