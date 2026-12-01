import { useEffect, useState } from "react";
import type { SpriteImage } from "./spriteSystem";

/** One load per URL for the lifetime of the page, shared by every card; null when it fails */
const loads = new Map<string, Promise<SpriteImage | null>>();

const load = (url: string): Promise<SpriteImage | null> => {
	const cached = loads.get(url);
	if (cached) {
		return cached;
	}

	const result = new Promise<SpriteImage | null>((resolve) => {
		const image = new Image();
		image.onload = (): void => {
			resolve({
				source: image,
				width: image.naturalWidth,
				height: image.naturalHeight,
			});
		};
		image.onerror = (): void => resolve(null);
		image.src = url;
	});
	loads.set(url, result);
	return result;
};

/**
 * The sprite images at `urls` once they have loaded, leaving out any that
 * fail. null until they finish loading, and when none of them load.
 */
export const useSpriteImages = (
	urls: readonly string[],
): SpriteImage[] | null => {
	const [images, setImages] = useState<SpriteImage[] | null>(null);
	// The same URLs often arrive in a new array, so compare them by content
	const key = urls.join("\n");

	useEffect(() => {
		let active = true;
		setImages(null);
		const wanted = key === "" ? [] : key.split("\n");
		void Promise.all(wanted.map(load)).then((loaded) => {
			if (!active) {
				return;
			}
			const found = loaded.filter((image): image is SpriteImage => {
				return image !== null;
			});
			setImages(found.length > 0 ? found : null);
		});
		return (): void => {
			active = false;
		};
	}, [key]);

	return images;
};
