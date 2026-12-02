import { generateIconUrl } from "@tme/library/src/misc/generateIconUrl";

/**
 * URL of the transparent cut-out version of an item icon, which sits next to
 * the icon with the extension swapped: `clothes/royal.jpg` → `clothes/royal.cutout.png`.
 * The file only exists for icons that have been cut out.
 */
export const getCutoutUrl = (icon: string): string => {
	return toCutoutUrl(generateIconUrl(icon));
};

/** URL of the cut-out version of an image URL, such as an item's Foundry image */
export const toCutoutUrl = (imageUrl: string): string => {
	return imageUrl.replace(/\.[^./]+$/, ".cutout.png");
};
