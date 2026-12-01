import type {
	SpriteFlap,
	SpriteSize,
} from "@tme/shared/src/types/itemAppearance";
import { type JSX, useMemo, useRef } from "react";
import styles from "../particles.module.css";
import { useLayeredParticleCanvas } from "../useParticleCanvas";
import { type SpriteImage, spriteSystem } from "./spriteSystem";
import { useSpriteImages } from "./useSpriteImages";

export interface OrbitSpritesProps {
	/** Sprite image URLs, each one subject painted facing up on a transparent background */
	images: readonly string[];
	size: SpriteSize;
	amount: number;
	/** How the sprites squash as they move, or null to keep them flat */
	flap: SpriteFlap | null;
}

interface OrbitCanvasesProps {
	images: readonly SpriteImage[];
	size: SpriteSize;
	amount: number;
	flap: SpriteFlap | null;
}

/** Runs the orbiting sprites across the back and front canvases once their images have loaded */
const OrbitCanvases = (props: OrbitCanvasesProps): JSX.Element => {
	const backRef = useRef<HTMLCanvasElement | null>(null);
	const frontRef = useRef<HTMLCanvasElement | null>(null);
	const system = useMemo(() => {
		return spriteSystem("ORBIT", props.images, props.size, props.flap);
	}, [props.images, props.size, props.flap]);
	useLayeredParticleCanvas(backRef, frontRef, system, props.amount);

	return (
		<>
			<canvas ref={backRef} className={styles.orbitBack} />
			<canvas ref={frontRef} className={styles.orbitFront} />
		</>
	);
};

/**
 * Painted sprites circling the middle of their container on a tilted ring.
 * The far half of the ring draws on a canvas at z-index 1 and the near half
 * on one at z-index 3, and the container makes no stacking context of its
 * own, so whatever its parent stacks at z-index 2 (the header art) sits
 * between them. Nothing shows until the images have loaded.
 */
export const OrbitSprites = (props: OrbitSpritesProps): JSX.Element => {
	const images = useSpriteImages(props.images);

	return (
		<div className={styles.orbit} data-sprites="ORBIT" aria-hidden="true">
			{images !== null && (
				<OrbitCanvases
					images={images}
					size={props.size}
					amount={props.amount}
					flap={props.flap}
				/>
			)}
		</div>
	);
};
