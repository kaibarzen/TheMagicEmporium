import type {
	SpriteFlap,
	SpriteMotion,
	SpriteSize,
} from "@tme/shared/src/types/itemAppearance";
import { type JSX, useMemo, useRef } from "react";
import styles from "../particles.module.css";
import { useParticleCanvas } from "../useParticleCanvas";
import { type SpriteImage, spriteSystem } from "./spriteSystem";
import { useSpriteImages } from "./useSpriteImages";

export interface SpritesProps {
	motion: SpriteMotion;
	/** Sprite image URLs, each one subject painted facing up on a transparent background */
	images: readonly string[];
	size: SpriteSize;
	amount: number;
	/** How the sprites squash as they move, or null to keep them flat */
	flap: SpriteFlap | null;
}

interface SpriteCanvasProps {
	motion: SpriteMotion;
	images: readonly SpriteImage[];
	size: SpriteSize;
	amount: number;
	flap: SpriteFlap | null;
}

/** Runs the sprites once their images have loaded */
const SpriteCanvas = (props: SpriteCanvasProps): JSX.Element => {
	const canvasRef = useRef<HTMLCanvasElement | null>(null);
	const system = useMemo(() => {
		return spriteSystem(props.motion, props.images, props.size, props.flap);
	}, [props.motion, props.images, props.size, props.flap]);
	useParticleCanvas(canvasRef, system, props.amount);

	return <canvas ref={canvasRef} className={styles.canvas} />;
};

/**
 * Painted sprites moving over their container: crawling along its border,
 * falling, rising, wandering, swimming, dripping, sprouting, blowing across it or
 * buzzing about. ORBIT belongs round the header art, in OrbitSprites.
 * Nothing shows until the images have loaded, and nothing at all if none of
 * them load.
 */
export const Sprites = (props: SpritesProps): JSX.Element => {
	const images = useSpriteImages(props.images);

	return (
		<div
			className={styles.sprites}
			data-sprites={props.motion}
			aria-hidden="true"
		>
			{images !== null && (
				<SpriteCanvas
					motion={props.motion}
					images={images}
					size={props.size}
					amount={props.amount}
					flap={props.flap}
				/>
			)}
		</div>
	);
};
