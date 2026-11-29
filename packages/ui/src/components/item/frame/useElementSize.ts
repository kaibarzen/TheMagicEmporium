import { type RefObject, useLayoutEffect, useState } from "react";

export interface ElementSize {
	width: number;
	height: number;
}

/**
 * The element's layout size, kept up to date as it resizes. Reads the size
 * before transforms, so a tilted card still reports its own width and height.
 */
export const useElementSize = (ref: RefObject<Element | null>): ElementSize => {
	const [size, setSize] = useState<ElementSize>({ width: 0, height: 0 });

	useLayoutEffect((): (() => void) | undefined => {
		const element = ref.current;
		if (!element) {
			return undefined;
		}
		const observer = new ResizeObserver((entries: ResizeObserverEntry[]) => {
			const rect = entries[0].contentRect;
			setSize({ width: rect.width, height: rect.height });
		});
		observer.observe(element);
		return (): void => {
			observer.disconnect();
		};
	}, [ref]);

	return size;
};
