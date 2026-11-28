/**
 * URL of the icon frame that belongs to a background, which sits next to it
 * with the extension swapped: `backgrounds/cave.jpg` → `backgrounds/cave.frame.png`.
 * The file only exists for backgrounds that have been given a frame.
 */
export const getFrameUrl = (background: string): string => {
	return background.replace(/\.[^./]+$/, ".frame.png");
};
