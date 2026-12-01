import { pickRandom } from "@tme/library/src/misc/pickRandom";
import type {
	SpriteFlap,
	SpriteMotion,
	SpriteSize,
} from "@tme/shared/src/types/itemAppearance";
import type { LayeredParticleSystem } from "../useParticleCanvas";
import { buzz } from "./buzz";
import { crawl } from "./crawl";
import { drift, FALL, RISE } from "./drift";
import { drip } from "./drip";
import { gust } from "./gust";
import type { Mover, MoverFactory, Range } from "./mover";
import { orbit } from "./orbit";
import { sprout } from "./sprout";
import { SWIM, WANDER, wander } from "./wander";

/** How each motion moves a sprite */
export const MOVERS: Record<SpriteMotion, MoverFactory> = {
	CRAWL: crawl,
	FALL: drift(FALL),
	RISE: drift(RISE),
	WANDER: wander(WANDER),
	SWIM: wander(SWIM),
	DRIP: drip,
	SPROUT: sprout,
	GUST: gust,
	BUZZ: buzz,
	ORBIT: orbit,
};

/** Range of a sprite's longest side (px) at each size */
export const SPRITE_SIZE_RANGES: Record<SpriteSize, Range> = {
	TINY: [6, 12],
	SMALL: [10, 22],
	MEDIUM: [18, 36],
	LARGE: [30, 60],
};

/** Speed (radians/s) of each flap's squash */
const FLAP_RATES: Record<SpriteFlap, number> = {
	WINGS: 14,
	COIN: 2.4,
};

/** Narrowest beating wings get, against their full width */
const FOLDED_WINGS = 0.3;

/** A loaded sprite image and its natural size */
export interface SpriteImage {
	source: CanvasImageSource;
	width: number;
	height: number;
}

export interface Sprite {
	mover: Mover;
	image: SpriteImage;
	/** Longest side (px) the image is drawn at, before the pose's scale */
	size: number;
	/** Seconds since the sprite was born, for its flap */
	age: number;
	/** Random offset, so sprites don't flap in step */
	phase: number;
}

/**
 * Width of a flapping sprite against its own at `age`: beating wings fold
 * in and spread out, a turning coin narrows to an edge and widens again
 * mirrored (negative). 1 without a flap.
 */
export const flapScale = (
	flap: SpriteFlap | null,
	age: number,
	phase: number,
): number => {
	if (flap === null) {
		return 1;
	}
	const wave = Math.cos(age * FLAP_RATES[flap] + phase);
	if (flap === "WINGS") {
		return FOLDED_WINGS + (1 - FOLDED_WINGS) * Math.abs(wave);
	}
	return wave;
};

/**
 * A size within the range, mostly toward the small end, so a few large
 * sprites stand out among many small ones
 */
export const rollSpriteSize = (range: Range): number => {
	return range[0] + (range[1] - range[0]) * Math.random() ** 2;
};

/** Draws a sprite at its pose, scaled so its longest side is its size, and squashed by its flap */
export const drawSprite = (
	ctx: CanvasRenderingContext2D,
	sprite: Sprite,
	flap: SpriteFlap | null,
): void => {
	const pose = sprite.mover.pose();
	if (pose.alpha <= 0 || pose.scale <= 0) {
		return;
	}
	const scale =
		(sprite.size * pose.scale) /
		Math.max(1, sprite.image.width, sprite.image.height);
	const width = sprite.image.width * scale;
	const height = sprite.image.height * scale;
	ctx.save();
	ctx.globalAlpha = pose.alpha;
	ctx.translate(pose.x, pose.y);
	ctx.rotate(pose.angle);
	ctx.scale(flapScale(flap, sprite.age, sprite.phase), 1);
	ctx.drawImage(sprite.image.source, -width / 2, -height / 2, width, height);
	ctx.restore();
};

/**
 * Sprites of the given images moving in one motion, each picking an image
 * and rolling a size. Its layer says whether a sprite is behind the header
 * art; only ORBIT ever is.
 */
export const spriteSystem = (
	motion: SpriteMotion,
	images: readonly SpriteImage[],
	size: SpriteSize,
	flap: SpriteFlap | null,
): LayeredParticleSystem<Sprite> => {
	const move = MOVERS[motion];
	const range = SPRITE_SIZE_RANGES[size];
	return {
		spawn: (width: number, height: number, scattered: boolean): Sprite => {
			const spriteSize = rollSpriteSize(range);
			return {
				mover: move(width, height, spriteSize, scattered),
				image: pickRandom(images),
				size: spriteSize,
				age: 0,
				phase: Math.random() * Math.PI * 2,
			};
		},
		step: (sprite: Sprite, dt: number): boolean => {
			sprite.age += dt;
			return sprite.mover.step(dt);
		},
		draw: (ctx: CanvasRenderingContext2D, sprite: Sprite): void => {
			drawSprite(ctx, sprite, flap);
		},
		layer: (sprite: Sprite) => {
			return sprite.mover.pose().behind ? "BACK" : "FRONT";
		},
		tinted: false,
	};
};
