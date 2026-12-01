/** Where a sprite is drawn this frame */
export interface SpritePose {
	x: number;
	y: number;
	/** Clockwise turn (radians); 0 draws the sprite as painted, facing up */
	angle: number;
	/** Opacity, 0..1 */
	alpha: number;
	/** Size against the sprite's own size, 1 as rolled */
	scale: number;
	/** True while the sprite passes behind the header art; only ORBIT does */
	behind: boolean;
}

/** The scale and layer of a sprite that stays its own size on the card */
export const FLAT = { scale: 1, behind: false } as const;

/** One sprite's movement, advanced every frame and read when it is drawn */
export interface Mover {
	/** Advances the movement by `dt` seconds; false once the sprite has gone */
	step: (dt: number) => boolean;
	pose: () => SpritePose;
}

/**
 * Starts one sprite's movement on a canvas of the given size. `size` is the
 * sprite's longest side (px), so it can keep clear of the edges or enter
 * from just beyond them. A `scattered` movement starts anywhere along its
 * path, so the canvas is full from the first frame.
 */
export type MoverFactory = (
	width: number,
	height: number,
	size: number,
	scattered: boolean,
) => Mover;

/** A closed range, [lowest, highest] */
export type Range = readonly [number, number];

/** A random number within the range */
export const between = (range: Range): number => {
	return range[0] + Math.random() * (range[1] - range[0]);
};

/** The angle that turns a sprite painted facing up to face along (dx, dy) */
export const facing = (dx: number, dy: number): number => {
	return Math.atan2(dx, -dy);
};

/**
 * Turns `current` toward `target` the shorter way round, by `share` of the
 * gap (0 keeps it, 1 snaps to the target)
 */
export const turnToward = (
	current: number,
	target: number,
	share: number,
): number => {
	const gap = Math.atan2(
		Math.sin(target - current),
		Math.cos(target - current),
	);
	return current + gap * Math.min(1, Math.max(0, share));
};

/**
 * Opacity over a sprite's life: fades in for `fadeIn` seconds after it is
 * born and out for `fadeOut` seconds before it dies
 */
export const lifeAlpha = (
	age: number,
	lifespan: number,
	fadeIn: number,
	fadeOut: number,
): number => {
	return Math.max(0, Math.min(1, age / fadeIn, (lifespan - age) / fadeOut));
};
